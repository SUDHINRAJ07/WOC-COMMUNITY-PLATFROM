import hashlib
import html
import logging
import socket
from smtplib import SMTPException
from datetime import timedelta
from django.conf import settings
from django.core import signing
from django.core.mail import EmailMultiAlternatives
from django.utils import timezone
from .models import EmailDeliveryLog, AuthAuditLog, PasswordResetToken, Notification

logger = logging.getLogger(__name__)

class MessageDeliveryError(Exception):
    pass

def get_client_ip(request):
    if not request:
        return None
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        return x_forwarded_for.split(',')[0].strip()
    return request.META.get('REMOTE_ADDR')

def get_user_agent(request):
    if not request:
        return ''
    return request.META.get('HTTP_USER_AGENT', '')[:255]

def log_auth_event(user, event_type, request=None, metadata=None):
    try:
        AuthAuditLog.objects.create(
            user=user if getattr(user, 'is_authenticated', False) or user else None,
            event_type=event_type,
            ip_address=get_client_ip(request),
            user_agent=get_user_agent(request),
            metadata=metadata or {}
        )
    except Exception as exc:
        logger.warning(f"Failed to record auth audit log: {exc}")

def create_in_app_notification(user, message):
    """Creates and persists an in-app notification in the database."""
    try:
        return Notification.objects.create(
            user=user,
            message=str(message)[:250],
            read=False
        )
    except Exception as exc:
        logger.warning(f"Failed to create notification: {exc}")
        return None

def _brand_website_url():
    """Returns the canonical public WOC website URL used on branded email logos and footer links."""
    return str(getattr(settings, 'PUBLIC_WEBSITE_URL', 'https://thewoc.org') or 'https://thewoc.org').rstrip('/')


def _action_base_url():
    """Returns the configured frontend origin for verification and password-reset action links."""
    return str(getattr(settings, 'FRONTEND_URL', 'https://thewoc.org') or 'https://thewoc.org').rstrip('/')


def _build_email_html(body_html, header_subtitle='WIND OF CHANGE', footer_note='BE THE CHANGE. BUILD YOUR FUTURE. — THE WOC Team', include_logo_img=True, include_footer_links=True):
    """Wraps transactional email bodies with the branded clickable WOC header and footer."""
    website_url = _brand_website_url()
    logo_img_url = f"{website_url}/icon-192.png" if website_url.startswith('https://') else 'https://thewoc.org/icon-192.png'
    logo_cell = (
        f'<td style="vertical-align: middle; padding-right: 14px;">'
        f'<div style="background-color: #FFFFFF; border-radius: 10px; padding: 7px; width: 44px; height: 44px; box-sizing: border-box; text-align: center;">'
        f'<img src="{logo_img_url}" width="30" height="30" alt="WOC" style="display: block; border: 0; width: 30px; height: 30px;" />'
        f'</div></td>'
        if include_logo_img else ''
    )
    footer_links_html = (
        f'<p style="font-size: 12px; color: #8C887E; margin: 0;">'
        f'Visit <a href="{website_url}/" target="_blank" rel="noopener noreferrer" style="color: #AB0C2F; text-decoration: underline;">THE WOC Website</a>'
        f' · Questions? <a href="mailto:thewoccommunity@gmail.com" style="color: #AB0C2F; text-decoration: underline;">thewoccommunity@gmail.com</a></p>'
        if include_footer_links else ''
    )
    return f"""
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"></head>
    <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #F6F4EE; margin: 0; padding: 36px 16px;">
      <div style="max-width: 580px; margin: 0 auto; background: #FFFFFF; border-radius: 10px; border: 1px solid #E8E5DF; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.04);">
        <div style="background-color: #AB0C2F; padding: 24px 28px; color: #FFFFFF;">
          <a href="{website_url}/" target="_blank" rel="noopener noreferrer" style="text-decoration: none; color: #FFFFFF; display: inline-block;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse: collapse;">
              <tr>
                {logo_cell}
                <td style="vertical-align: middle;">
                  <span style="display: block; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 25px; font-weight: 700; letter-spacing: -0.02em; line-height: 1.05; color: #FFFFFF;">WOC</span>
                  <span style="display: block; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 11px; font-weight: 600; letter-spacing: 0.22em; line-height: 1.3; margin-top: 4px; color: rgba(255,255,255,0.92);">{header_subtitle}</span>
                </td>
              </tr>
            </table>
          </a>
        </div>
        <div style="padding: 32px 28px; color: #2B2A27; line-height: 1.65; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
          {body_html}
          <hr style="border: none; border-top: 1px solid #EAE7E1; margin: 26px 0 18px;" />
          <p style="font-size: 12px; color: #8C887E; margin: 0 0 6px;">{footer_note}</p>
          {footer_links_html}
        </div>
      </div>
    </body>
    </html>
    """


def safe_send_mail(subject, plain_text, recipient_email, html_message, template_name, max_retries=2):
    """
    Sends transactional email with transient error retry mechanism and delivery logs.
    """
    preview_backend = any(name in settings.EMAIL_BACKEND for name in ['console.EmailBackend', 'filebased.EmailBackend'])
    if not settings.DEBUG and preview_backend:
        EmailDeliveryLog.objects.create(recipient=recipient_email,subject=subject,template_name=template_name,status='failed',error_message='A live SMTP backend must be configured.')
        return False
    status = 'sent'
    error_msg = ''
    attempt = 0
    while attempt <= max_retries:
        try:
            msg = EmailMultiAlternatives(
                subject=subject,
                body=plain_text,
                from_email=settings.DEFAULT_FROM_EMAIL,
                to=[recipient_email],
            )
            msg.attach_alternative(html_message, "text/html")
            accepted = msg.send(fail_silently=False)
            if accepted != 1:
                raise SMTPException('Email provider did not accept the message.')
            status = 'sent'
            error_msg = ''
            break
        except (socket.timeout, socket.error, ConnectionError, SMTPException) as exc:
            attempt += 1
            if attempt > max_retries:
                status = 'failed'
                error_msg = f"Failed after {attempt} attempts: {exc}"
                logger.error(f"Email retry exhausted for {recipient_email}: {exc}")
            else:
                logger.warning(f"Email delivery attempt {attempt} failed for {recipient_email}, retrying: {exc}")
        except Exception as exc:
            status = 'failed'
            error_msg = str(exc)
            logger.error(f"Email delivery error to {recipient_email}: {exc}")
            break

    try:
        EmailDeliveryLog.objects.create(
            recipient=recipient_email,
            subject=subject,
            template_name=template_name,
            status=status,
            error_message=error_msg
        )
    except Exception as exc:
        logger.warning(f"Failed to record email delivery log: {exc}")

    return status == 'sent'

def send_verification_email(user, request=None):
    """Generates a secure single-use verification token and dispatches branded email."""
    token = signing.dumps({'user': user.id, 'email': user.email, 'ts': timezone.now().isoformat()}, salt='verify-email')
    verify_url = f"{_action_base_url()}/verify/?token={token}"
    subject = "Verify your WOC email address"
    name = user.first_name or "Student"
    
    html_content = _build_email_html(
        body_html=f"""
          <h2 style="margin-top: 0; font-size: 20px; color: #1D1C1A;">Verify your student account</h2>
          <p>Hello {name},</p>
          <p>Thank you for joining <strong>THE WOC</strong> community. Please verify your email address to complete your registration and activate your student account.</p>
          <div style="margin: 32px 0;">
            <a href="{verify_url}" style="background-color: #AB0C2F; color: #FFFFFF; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 15px; display: inline-block;">Verify Email Address</a>
          </div>
          <p style="font-size: 13px; color: #6D695F;">This verification link will expire in 24 hours. For your security, this link can only be used once.</p>
          <p style="font-size: 13px; color: #6D695F; word-break: break-all;">If the button above does not work, copy and paste this link into your browser:<br><a href="{verify_url}" style="color: #AB0C2F;">{verify_url}</a></p>
        """,
        footer_note="If you did not create an account on THE WOC platform, you can safely ignore this email.",
    )
    
    plain_text = f"""Hello {name},

Thank you for joining THE WOC community. Please verify your email address to complete your registration and activate your student account.

Verify your email: {verify_url}

This link expires in 24 hours and can only be used once.

If you did not create an account on THE WOC, please ignore this email.
"""

    if not safe_send_mail("Verify your WOC email address", plain_text, user.email, html_content, 'email_verification'):
        raise MessageDeliveryError('Your verification email could not be sent. Please try resending it shortly.')
    return verify_url

def send_email_otp(email, otp, user=None, recipient_name=None):
    """Sends a branded 6-digit email verification OTP via configured SMTP."""
    raw_name = (user.first_name if user and user.first_name else recipient_name) or "Student"
    name = html.escape(str(raw_name).strip() or "Student")
    subject = "Your THE WOC Email Verification Code"

    html_content = _build_email_html(
        body_html=f"""
          <h2 style="margin-top: 0; font-size: 20px; color: #1D1C1A;">Email Verification Code</h2>
          <p>Hello {name},</p>
          <p>Use the following 6-digit verification code to verify your email address on <strong>THE WOC</strong> platform:</p>
          <div style="margin: 28px 0; padding: 18px 24px; background-color: #F6F4EE; border: 1px dashed #AB0C2F; border-radius: 8px; text-align: center;">
            <span style="font-size: 32px; font-weight: 700; letter-spacing: 8px; color: #AB0C2F;">{otp}</span>
          </div>
          <p style="font-size: 13px; color: #6D695F;">This code expires in <strong>5 minutes</strong> and can only be used once. Do not share this code with anyone.</p>
        """,
        footer_note="If you did not request this code on THE WOC, you can safely ignore this email.",
        include_logo_img=False,
        include_footer_links=False,
    )

    plain_text = f"""Hello {name},

Your THE WOC email verification code is: {otp}

This code expires in 5 minutes and can only be used once. Do not share it with anyone.

If you did not request this code, please ignore this email.
"""

    if not safe_send_mail(subject, plain_text, email, html_content, 'email_otp'):
        raise MessageDeliveryError('Your verification OTP email could not be sent. Please try again shortly.')
    return True


def send_welcome_email(user):
    """Sends an engaging, branded welcome email once account creation and email verification complete."""
    subject = "Welcome to THE WOC — Your Account Is Ready!"
    raw_name = (user.first_name or "Student").strip() or "Student"
    safe_name = html.escape(raw_name)
    website_url = _brand_website_url()

    pathways = [
        ("01", "#AB0C2F", "WOC Academy", "Master practical skills, real projects, and mentor-guided learning tracks.", f"{website_url}/academy/", "Explore Academy"),
        ("02", "#1D4ED8", "Careers &amp; Internships", "Discover curated internships, fresher opportunities, and industry connections.", f"{website_url}/careers/", "Browse Careers"),
        ("03", "#B45309", "Events, Sports &amp; Culturals", "Step onto campus stages, hackathons, fests, and student-led clubs.", f"{website_url}/events/", "See Events"),
        ("04", "#15803D", "Incubation &amp; Leadership", "Pitch original ideas, collaborate with peers, and grow student initiatives.", f"{website_url}/incubation/", "Discover More"),
    ]
    pathway_rows = "".join(
        f"""
        <tr>
          <td style="padding: 0 0 12px 0;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse: collapse; background-color: #FAF9F6; border: 1px solid #EAE7E1; border-left: 4px solid {accent}; border-radius: 8px;">
              <tr>
                <td style="padding: 14px 16px;">
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse: collapse;">
                    <tr>
                      <td style="vertical-align: top; width: 34px; padding-right: 12px;">
                        <span style="display: inline-block; width: 28px; height: 28px; line-height: 28px; text-align: center; border-radius: 7px; background-color: #FFFFFF; border: 1px solid #E5E1D8; color: {accent}; font-size: 11px; font-weight: 700; font-style: normal;">{num}</span>
                      </td>
                      <td style="vertical-align: top;">
                        <p style="margin: 0 0 3px 0; font-size: 15px; font-weight: 700; color: #1D1C1A; font-style: normal;">{title}</p>
                        <p style="margin: 0 0 8px 0; font-size: 13px; line-height: 1.5; color: #5C584F; font-style: normal;">{desc}</p>
                        <a href="{href}" target="_blank" rel="noopener noreferrer" style="font-size: 12.5px; font-weight: 600; color: {accent}; text-decoration: none; font-style: normal;">{cta} &rarr;</a>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        """
        for num, accent, title, desc, href, cta in pathways
    )

    html_content = _build_email_html(
        body_html=f"""
          <div style="margin: 0 0 14px 0;">
            <span style="display: inline-block; padding: 5px 12px; border-radius: 999px; background-color: #EEF7F0; border: 1px solid #C6E6CC; color: #166534; font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; font-style: normal;">&#10003; Account Verified &amp; Active</span>
          </div>
          <h2 style="margin: 0 0 10px 0; font-size: 24px; line-height: 1.25; font-weight: 700; color: #1D1C1A; letter-spacing: -0.02em; font-style: normal;">Welcome aboard, {safe_name}!</h2>
          <p style="margin: 0 0 20px 0; font-size: 15px; line-height: 1.6; color: #4A473F; font-style: normal;">Your account is ready. You are now part of <strong>THE WOC &mdash; Wind of Change</strong>, a student community built to turn curiosity into real skills, campus stage presence, and career momentum.</p>

          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse: collapse; margin: 0 0 22px 0; border-radius: 10px; overflow: hidden; background-color: #7D0722; background: linear-gradient(135deg, #AB0C2F 0%, #6D061D 100%);">
            <tr>
              <td style="padding: 18px 20px;">
                <p style="margin: 0 0 4px 0; font-size: 10.5px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: #FFE1A0; font-style: normal;">BE THE CHANGE. BUILD YOUR FUTURE.</p>
                <p style="margin: 0; font-size: 14.5px; line-height: 1.5; color: #FFFFFF; font-weight: 500; font-style: normal;">Learn with mentors, showcase your talent at campus fests, and unlock internships &mdash; all from one dashboard.</p>
              </td>
            </tr>
          </table>

          <p style="margin: 0 0 12px 0; font-size: 12px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: #AB0C2F; font-style: normal;">Where would you like to start?</p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse: collapse;">
            {pathway_rows}
          </table>

          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse: collapse; margin: 8px 0 24px 0; background-color: #F6F4EE; border-radius: 8px;">
            <tr>
              <td style="padding: 13px 16px; font-size: 12.5px; line-height: 1.55; color: #4A473F; font-style: normal;">
                <strong style="color: #1D1C1A;">Quick next steps:</strong> Complete your student profile &rarr; Save your favourite courses or opportunities &rarr; Join an upcoming event.
              </td>
            </tr>
          </table>

          <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse: collapse; margin: 0 0 22px 0;">
            <tr>
              <td style="padding: 0 10px 10px 0;">
                <a href="{website_url}/dashboard/" target="_blank" rel="noopener noreferrer" style="background-color: #AB0C2F; color: #FFFFFF; padding: 13px 24px; text-decoration: none; border-radius: 7px; font-weight: 600; font-size: 14.5px; display: inline-block; font-style: normal;">Open My Dashboard &rarr;</a>
              </td>
              <td style="padding: 0 0 10px 0;">
                <a href="{website_url}/" target="_blank" rel="noopener noreferrer" style="background-color: #FAF9F6; color: #AB0C2F; border: 1px solid #D9C4C9; padding: 12px 20px; text-decoration: none; border-radius: 7px; font-weight: 600; font-size: 14px; display: inline-block; font-style: normal;">Explore THE WOC</a>
              </td>
            </tr>
          </table>

          <p style="margin: 0; font-size: 14px; line-height: 1.6; color: #4A473F; font-style: normal;">We are excited to see what you learn, build, and lead next.<br/><strong style="color: #1D1C1A;">&mdash; Team THE WOC</strong></p>
        """,
    )

    plain_text = f"""Hello {raw_name},

Welcome aboard THE WOC — Wind of Change! Your account has been verified and is now active.

BE THE CHANGE. BUILD YOUR FUTURE.
One student community built to turn curiosity into real skills, campus stage presence, and career momentum.

Where you can start:
01. WOC Academy — Skill-building courses, projects & mentors ({website_url}/academy/)
02. Careers & Internships — Internships & fresher roles ({website_url}/careers/)
03. Events, Sports & Culturals — Campus stages, hackathons & clubs ({website_url}/events/)
04. Incubation & Leadership — Pitch ideas & build initiatives ({website_url}/incubation/)

Quick next steps: Complete your student profile -> Save courses or opportunities -> Join an upcoming event.

Open My Dashboard: {website_url}/dashboard/
Explore THE WOC: {website_url}/

We are excited to see what you learn, build, and lead next.
— Team THE WOC
"""

    return safe_send_mail(subject, plain_text, user.email, html_content, 'welcome')

def send_password_reset_email(user, request=None):
    """Generates a secure single-use 1-hour password reset token and dispatches branded email."""
    raw_token = secrets.token_urlsafe(32)
    token_hash = hashlib.sha256(raw_token.encode('utf-8')).hexdigest()
    
    # Invalidate any existing unused tokens for this user
    PasswordResetToken.objects.filter(user=user, used=False).update(used=True)
    
    # Create new 15-minute token
    PasswordResetToken.objects.create(
        user=user,
        token_hash=token_hash,
        expires_at=timezone.now() + timedelta(minutes=15)
    )
    
    reset_url = f"{_action_base_url()}/reset-password/?token={raw_token}"
    subject = "Reset your WOC password"
    name = user.first_name or "Student"
    
    html_content = _build_email_html(
        body_html=f"""
          <h2 style="margin-top: 0; font-size: 20px; color: #1D1C1A;">Password Reset Request</h2>
          <p>Hello {name},</p>
          <p>We received a request to reset the password for your <strong>THE WOC</strong> account. Click the button below to choose a new password:</p>
          <div style="margin: 32px 0;">
            <a href="{reset_url}" style="background-color: #AB0C2F; color: #FFFFFF; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 15px; display: inline-block;">Reset Password</a>
          </div>
          <p style="font-size: 13px; color: #6D695F;">For your security, this password reset link will expire in <strong>15 minutes</strong> and can only be used once.</p>
          <p style="font-size: 13px; color: #6D695F; word-break: break-all;">If the button above does not work, copy and paste this link into your browser:<br><a href="{reset_url}" style="color: #AB0C2F;">{reset_url}</a></p>
        """,
        footer_note="If you did not request a password reset, you can safely ignore this email. Your current password remains unchanged.",
    )
    
    plain_text = f"""Hello {name},

We received a request to reset the password for your THE WOC account.

Reset your password: {reset_url}

This link will expire in 15 minutes and can only be used once.

If you did not request a password reset, you can safely ignore this email.
"""

    if not safe_send_mail(subject, plain_text, user.email, html_content, 'password_reset'):
        raise MessageDeliveryError('The reset email could not be sent. Please try again shortly.')
    return reset_url

def send_registration_confirmation_email(user, program, record):
    """Sends a branded confirmation email when a student registers for a program."""
    name = user.first_name or "Student"
    subject = f"Registration Confirmed: {program.title} | THE WOC"
    dashboard_url = f"{_brand_website_url()}/dashboard/"
    
    html_content = _build_email_html(
        header_subtitle="REGISTRATION CONFIRMATION",
        body_html=f"""
          <h2 style="margin-top: 0; font-size: 20px; color: #1D1C1A;">You are registered, {name}!</h2>
          <p>We received your registration for <strong>{program.title}</strong>. Your application details have been saved in your WOC student profile.</p>
          <div style="background-color: #F9F8F5; border: 1px solid #EAE7E1; border-radius: 6px; padding: 18px 22px; margin: 24px 0;">
            <p style="margin: 0 0 8px; font-size: 14px;"><strong>Program:</strong> {program.title}</p>
            <p style="margin: 0 0 8px; font-size: 14px;"><strong>Module:</strong> {program.module.capitalize()} ({program.category})</p>
            <p style="margin: 0 0 8px; font-size: 14px;"><strong>Location / Mode:</strong> {program.location}</p>
            <p style="margin: 0 0 8px; font-size: 14px;"><strong>Status:</strong> {record.status.replace('_', ' ').capitalize()}</p>
            <p style="margin: 0; font-size: 12px; color: #8C887E;">Reference ID: {record.id}</p>
          </div>
          <div style="margin: 28px 0;">
            <a href="{dashboard_url}" style="background-color: #AB0C2F; color: #FFFFFF; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 15px; display: inline-block;">View in My Dashboard</a>
          </div>
          <p style="font-size: 13px; color: #6D695F;">You can review your registration status, learning progress, and certificates anytime through your dashboard.</p>
        """,
    )
    
    plain_text = f"""Hello {name},

Your registration for {program.title} has been confirmed.

Module: {program.module.capitalize()} ({program.category})
Status: {record.status}
Reference ID: {record.id}

View your dashboard: {dashboard_url}

BE THE CHANGE. BUILD YOUR FUTURE.
"""

    return safe_send_mail(subject, plain_text, user.email, html_content, 'registration_confirmation')

def send_status_update_email(user, program, status):
    """Sends a branded email notification when a student application or record status is updated."""
    name = user.first_name or "Student"
    status_label = status.replace('_', ' ').capitalize()
    subject = f"Application Update: {program.title} is {status_label} | THE WOC"
    dashboard_url = f"{_brand_website_url()}/dashboard/"
    
    html_content = _build_email_html(
        header_subtitle="APPLICATION STATUS UPDATE",
        body_html=f"""
          <h2 style="margin-top: 0; font-size: 20px; color: #1D1C1A;">Hello {name},</h2>
          <p>The status of your registration for <strong>{program.title}</strong> has been updated to:</p>
          <div style="background-color: #F9F8F5; border-left: 4px solid #AB0C2F; border-radius: 4px; padding: 14px 18px; margin: 20px 0;">
            <span style="font-size: 18px; font-weight: 700; color: #AB0C2F;">{status_label}</span>
          </div>
          <p>Please check your student dashboard for further details or next steps regarding this program.</p>
          <div style="margin: 28px 0;">
            <a href="{dashboard_url}" style="background-color: #AB0C2F; color: #FFFFFF; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 15px; display: inline-block;">Check Dashboard</a>
          </div>
        """,
    )
    
    plain_text = f"""Hello {name},

The status of your registration for {program.title} has been updated to: {status_label}.

View your dashboard: {dashboard_url}

BE THE CHANGE. BUILD YOUR FUTURE.
"""

    return safe_send_mail(subject, plain_text, user.email, html_content, 'status_update')

import re
import secrets
import json
import urllib.request
import urllib.parse
from django.contrib.auth.hashers import make_password, check_password

def normalize_phone_number(raw_phone, default_country='+91'):
    """Normalizes phone number to E.164 format with +91 default support."""
    if not raw_phone:
        raise ValueError('Mobile number is required.')
    cleaned = re.sub(r'[\s\-\(\)]', '', str(raw_phone).strip())
    if cleaned.startswith('00'):
        cleaned = '+' + cleaned[2:]
    if cleaned.startswith('+'):
        if not re.match(r'^\+[1-9]\d{7,14}$', cleaned):
            raise ValueError('Invalid international mobile number format.')
        return cleaned
    # If 10 digits without country prefix, apply default country code
    if re.match(r'^[6-9]\d{9}$', cleaned):
        country_code = default_country if default_country.startswith('+') else f"+{default_country}"
        return f"{country_code}{cleaned}"
    if re.match(r'^\d{8,14}$', cleaned):
        country_code = default_country if default_country.startswith('+') else f"+{default_country}"
        return f"{country_code}{cleaned}"
    raise ValueError('Enter a valid 10-digit mobile number.')

def mask_phone_number(phone):
    """Masks a phone number for display e.g. +91 98****3210."""
    p = str(phone).strip()
    if len(p) <= 6:
        return p
    return f"{p[:5]}****{p[-3:]}"

def generate_secure_otp():
    """Generates a cryptographically secure 6-digit random OTP."""
    return f"{secrets.SystemRandom().randint(100000, 999999)}"

def normalize_indian_mobile(phone_number):
    """Extracts and validates a 10-digit Indian mobile number for NinzaSMS."""
    cleaned = re.sub(r'[\s\-\(\)]', '', str(phone_number or '').strip())
    if cleaned.startswith('+91'):
        cleaned = cleaned[3:]
    elif cleaned.startswith('91') and len(cleaned) == 12:
        cleaned = cleaned[2:]
    elif cleaned.startswith('0') and len(cleaned) == 11:
        cleaned = cleaned[1:]
    if not re.match(r'^[6-9]\d{9}$', cleaned):
        raise ValueError('Enter a valid 10-digit Indian mobile number.')
    return cleaned


def send_sms_otp(phone_number, otp):
    """Send 6-digit OTP via configured SMS provider; never fake live delivery."""
    import urllib.error
    provider = getattr(settings, 'SMS_PROVIDER', 'ninzasms').lower()
    test_mode = getattr(settings, 'SMS_TEST_MODE', False) or (
        settings.DEBUG and getattr(settings, 'SMS_DEV_MODE', False) and provider == 'test_mode'
    )
    if test_mode:
        return {'mode': 'test'}

    if provider == 'ninzasms':
        api_key = getattr(settings, 'NINZASMS_API_KEY', '').strip()
        api_url = getattr(settings, 'NINZASMS_API_URL', 'https://ninzasms.in.net/auth/send_sms.php').strip()
        sender_id = str(getattr(settings, 'NINZASMS_SENDER_ID', '')).strip()
        if not api_key or not api_url or not sender_id or not sender_id.isdigit() or int(sender_id)<=0:
            raise MessageDeliveryError('Mobile OTP service is not configured. Please contact support.')
        try:
            indian_mobile = normalize_indian_mobile(phone_number)
        except ValueError as exc:
            raise MessageDeliveryError(str(exc))

        sender_val = int(sender_id) if str(sender_id).strip().isdigit() else str(sender_id).strip()
        payload = json.dumps({
            'sender_id': sender_val,
            'numbers': indian_mobile,
            'variables_values': str(otp),
            'rout': 'sms',
        }).encode('utf-8')
        req = urllib.request.Request(api_url, data=payload, method='POST')
        req.add_header('Authorization', f'Bearer {api_key}')
        req.add_header('Content-Type', 'application/json')
        req.add_header('Accept', 'application/json')

        try:
            with urllib.request.urlopen(req, timeout=10) as response:
                raw_body = response.read().decode('utf-8', errors='replace')
            try:
                result = json.loads(raw_body)
            except ValueError:
                raise MessageDeliveryError('SMS gateway returned an invalid response. Please try again shortly.')
            if not isinstance(result, dict):
                raise MessageDeliveryError('SMS gateway returned an invalid response. Please try again shortly.')
            # NinzaSMS documents status=1 as acceptance, status=0 as rejection.
            # Retain explicit legacy success flags; never infer success from HTTP 200.
            status_flag = result.get('status', result.get('return', result.get('success')))
            accepted = status_flag is True or str(status_flag).strip().lower() in ['1', 'true', 'success', 'sent', 'accepted', 'queued']
            msg_text = str(result.get('msg', '') or result.get('message', '') or result.get('error', '')).lower()
            if not accepted:
                logger.warning('NinzaSMS rejected OTP for %s', mask_phone_number(phone_number))
                if 'balance' in msg_text or 'credit' in msg_text:
                    raise MessageDeliveryError('SMS delivery is temporarily unavailable due to gateway balance limits.')
                if 'auth' in msg_text or 'key' in msg_text or 'token' in msg_text or 'unauthorized' in msg_text:
                    raise MessageDeliveryError('SMS gateway authentication failed. Please contact support.')
                raise MessageDeliveryError('SMS could not be sent. Please verify your mobile number and try again.')
            return {'mode': 'live', 'provider': 'ninzasms'}
        except MessageDeliveryError:
            raise
        except urllib.error.HTTPError as exc:
            err_body = exc.read().decode('utf-8', errors='replace').lower() if exc.fp else ''
            logger.warning('NinzaSMS HTTP %s for %s', exc.code, mask_phone_number(phone_number))
            if exc.code in (401, 403) or 'unauthorized' in err_body or 'invalid' in err_body:
                raise MessageDeliveryError('SMS gateway credentials are invalid. Please contact support.')
            if exc.code == 402 or 'balance' in err_body or 'credit' in err_body:
                raise MessageDeliveryError('SMS delivery is temporarily unavailable due to gateway balance limits.')
            raise MessageDeliveryError('SMS could not be sent right now. Please try again shortly.')
        except (urllib.error.URLError, TimeoutError):
            logger.warning('NinzaSMS timeout/connection error for %s', mask_phone_number(phone_number))
            raise MessageDeliveryError('SMS gateway timed out. Please try again shortly.')
        except Exception:
            logger.warning('NinzaSMS unexpected error for %s', mask_phone_number(phone_number))
            raise MessageDeliveryError('SMS could not be sent. Please try again shortly.')

    if provider == 'msg91':
        key = getattr(settings, 'MSG91_AUTH_KEY', '')
        template = getattr(settings, 'MSG91_TEMPLATE_ID', '')
        if not key or not template:
            raise MessageDeliveryError('Mobile OTP is not available yet. Please use email or contact WOC.')
        query = urllib.parse.urlencode({'template_id': template, 'mobile': phone_number.lstrip('+'), 'otp': otp, 'otp_length': 6, 'otp_expiry': 5})
        req = urllib.request.Request('https://control.msg91.com/api/v5/otp?' + query, data=b'{}', method='POST')
        req.add_header('authkey', key)
        req.add_header('Content-Type', 'application/json')
        try:
            with urllib.request.urlopen(req, timeout=10) as response:
                result = json.loads(response.read().decode('utf-8'))
            if result.get('type') != 'success':
                raise MessageDeliveryError('SMS could not be sent. Check the number and try again shortly.')
            return {'mode': 'live'}
        except MessageDeliveryError:
            raise
        except Exception:
            logger.warning('MSG91 delivery request failed for %s', mask_phone_number(phone_number))
            raise MessageDeliveryError('SMS could not be sent. Please try again shortly.')
    if provider == 'twilio':
        import base64
        sid = getattr(settings, 'TWILIO_ACCOUNT_SID', '')
        token = getattr(settings, 'TWILIO_AUTH_TOKEN', '')
        sender = getattr(settings, 'TWILIO_PHONE_NUMBER', '')
        if not sid or not token or not sender:
            raise MessageDeliveryError('Mobile OTP is not available yet. Please use email or contact WOC.')
        body = urllib.parse.urlencode({'To': phone_number, 'From': sender, 'Body': f'Your WOC verification code is {otp}. Valid for 5 minutes.'}).encode()
        req = urllib.request.Request(f'https://api.twilio.com/2010-04-01/Accounts/{sid}/Messages.json', data=body, method='POST')
        req.add_header('Authorization', 'Basic ' + base64.b64encode(f'{sid}:{token}'.encode()).decode())
        try:
            with urllib.request.urlopen(req, timeout=10) as response:
                result = json.loads(response.read().decode())
            if result.get('status') not in ['queued', 'accepted', 'sending', 'sent', 'delivered']:
                raise ValueError('Provider rejected SMS')
            return {'mode': 'live'}
        except Exception:
            raise MessageDeliveryError('SMS could not be sent. Please try again shortly.')
    raise MessageDeliveryError('Mobile OTP is not available yet. Please use email or contact WOC.')


class AccountLinkingRequiredError(Exception):
    def __init__(self, message, email, sub):
        super().__init__(message)
        self.email = email
        self.sub = sub

def build_google_auth_url(request):
    """Builds the official Google OAuth 2.0 authorization URL."""
    client_id = getattr(settings, 'GOOGLE_CLIENT_ID', '')
    if not client_id:
        raise ValueError("Google Client ID is not configured on the server.")
    redirect_uri = getattr(settings, 'GOOGLE_REDIRECT_URI', f"{settings.FRONTEND_URL}/verify/?google_callback=true")
    state = signing.dumps({'nonce': secrets.token_urlsafe(24)}, salt='google-oauth-state')
    request.session['google_oauth_state'] = state
    params = {
        'client_id': client_id,
        'redirect_uri': redirect_uri,
        'response_type': 'code',
        'scope': 'openid email profile',
        'access_type': 'online',
        'state': state,
        'prompt': 'select_account'
    }
    return f"https://accounts.google.com/o/oauth2/v2/auth?{urllib.parse.urlencode(params)}"

def verify_google_id_token(id_token_str):
    """Verifies a Google ID token with Google's public tokeninfo endpoint."""
    if not id_token_str or not isinstance(id_token_str, str):
        raise ValueError("ID token is required.")
    
    # Safe Mocked OAuth for tests and local development testing
    if getattr(settings, 'DEBUG', False) and getattr(settings, 'AUTH_TEST_MODE', False) and id_token_str.startswith('mock-google-token:'):
        parts = id_token_str.split(':')
        mock_email = parts[1] if len(parts) > 1 else 'mockstudent@gmail.com'
        mock_sub = parts[2] if len(parts) > 2 else 'google-mock-sub-12345'
        mock_name = parts[3] if len(parts) > 3 else 'Mock Google User'
        return {
            'sub': mock_sub,
            'email': mock_email.lower(),
            'name': mock_name,
            'email_verified': True,
            'picture': ''
        }

    try:
        url = f"https://oauth2.googleapis.com/tokeninfo?id_token={urllib.parse.quote(id_token_str)}"
        req = urllib.request.Request(url, method='GET')
        with urllib.request.urlopen(req, timeout=10) as resp:
            data = json.loads(resp.read().decode('utf-8'))
    except Exception as exc:
        logger.error(f"Google ID token verification failed: {exc}")
        raise ValueError("Invalid or expired Google ID token.")

    if data.get('error') or data.get('error_description'):
        raise ValueError(data.get('error_description', 'Invalid Google token.'))
    
    iss = data.get('iss')
    if iss not in ['accounts.google.com', 'https://accounts.google.com']:
        raise ValueError("Invalid token issuer.")
    
    expected_aud = getattr(settings, 'GOOGLE_CLIENT_ID', '')
    if not expected_aud or data.get('aud') != expected_aud:
        raise ValueError("Token audience does not match this application.")
    
    email = data.get('email', '').strip().lower()
    email_verified = data.get('email_verified') in (True, 'true', 'True', 1)
    if not email or not email_verified:
        raise ValueError("Google account email is not verified.")
    
    sub = data.get('sub')
    if not sub:
        raise ValueError("Missing subject identifier in Google token.")
    
    return {
        'sub': sub,
        'email': email,
        'name': data.get('name', ''),
        'picture': data.get('picture', ''),
        'email_verified': True
    }

def exchange_google_code(code, redirect_uri=None):
    """Exchanges an authorization code for Google tokens and verifies the ID token."""
    client_id = getattr(settings, 'GOOGLE_CLIENT_ID', '')
    client_secret = getattr(settings, 'GOOGLE_CLIENT_SECRET', '')
    if not client_id or not client_secret:
        raise ValueError("Google OAuth credentials are not fully configured.")
    
    target_redirect = redirect_uri or getattr(settings, 'GOOGLE_REDIRECT_URI', f"{settings.FRONTEND_URL}/verify/?google_callback=true")
    token_url = "https://oauth2.googleapis.com/token"
    data = urllib.parse.urlencode({
        'code': code,
        'client_id': client_id,
        'client_secret': client_secret,
        'redirect_uri': target_redirect,
        'grant_type': 'authorization_code'
    }).encode('utf-8')
    
    try:
        req = urllib.request.Request(token_url, data=data, method='POST')
        req.add_header('Content-Type', 'application/x-www-form-urlencoded')
        with urllib.request.urlopen(req, timeout=10) as resp:
            resp_data = json.loads(resp.read().decode('utf-8'))
    except Exception as exc:
        logger.error(f"Google code exchange failed: {exc}")
        raise ValueError("Failed to exchange Google authorization code.")
    
    id_token_str = resp_data.get('id_token')
    if not id_token_str:
        raise ValueError("Google did not return an ID token.")
    
    return verify_google_id_token(id_token_str)

def handle_google_user(google_info, link_password=None, current_user=None):
    """
    Safely creates or links a user from verified Google OAuth credentials.
    CRITICAL: Does NOT automatically link to an existing user based solely on email
    unless the user proves ownership via password or active session.
    """
    from django.contrib.auth.models import User
    from django.db import transaction
    from .models import OAuthIdentity, Profile

    sub = str(google_info['sub']).strip()
    email = str(google_info['email']).strip().lower()
    name = str(google_info.get('name', '')).strip() or 'Google Student'

    # 1. Existing OAuth identity mapping found
    existing_identity = OAuthIdentity.objects.select_related('user__profile').filter(provider='google', provider_uid=sub).first()
    if existing_identity:
        return existing_identity.user, 'logged_in'

    # 2. Check if a local WOC user with this email already exists
    existing_user = User.objects.filter(email=email).first()
    if existing_user:
        # If user is already authenticated as this user, link safely
        if current_user and current_user.is_authenticated and current_user.id == existing_user.id:
            OAuthIdentity.objects.create(
                user=existing_user,
                provider='google',
                provider_uid=sub,
                email=email,
                extra_data=google_info
            )
            return existing_user, 'linked'

        # If link password was provided, verify ownership
        if link_password:
            if existing_user.check_password(link_password):
                OAuthIdentity.objects.create(
                    user=existing_user,
                    provider='google',
                    provider_uid=sub,
                    email=email,
                    extra_data=google_info
                )
                return existing_user, 'linked'
            else:
                raise ValueError("Incorrect WOC password. Account linking rejected.")

        # Require explicit password verification to prevent insecure account takeover
        raise AccountLinkingRequiredError(
            "An account with this email already exists. Enter your WOC password to link your Google account.",
            email=email,
            sub=sub
        )

    # 3. New user signup via Google
    with transaction.atomic():
        user = User.objects.create_user(username=email, email=email, first_name=name)
        user.set_unusable_password()
        user.save()
        Profile.objects.create(
            user=user,
            age=18,
            guardian_consent=True,
            institution='',
            roles=['student'],
            auth_provider='google',
            email_verified=True,
            email_verified_at=timezone.now()
        )
        OAuthIdentity.objects.create(
            user=user,
            provider='google',
            provider_uid=sub,
            email=email,
            extra_data=google_info
        )
        send_welcome_email(user)
        create_in_app_notification(user, 'Welcome to THE WOC! Your account is ready — explore courses, events and opportunities.')
        from .models import PendingEmailSignup, EmailOTPChallenge
        PendingEmailSignup.objects.filter(email=email).delete()
        EmailOTPChallenge.objects.filter(email=email, consumed_at__isnull=True).update(consumed_at=timezone.now())
        return user, 'created'


