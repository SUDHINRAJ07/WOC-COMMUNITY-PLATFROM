from django.conf import settings
from django.db import migrations


def move_incomplete_otp_users_to_pending(apps, schema_editor):
    app_label, model_name = settings.AUTH_USER_MODEL.split('.')
    User = apps.get_model(app_label, model_name)
    Profile = apps.get_model('core', 'Profile')
    PendingEmailSignup = apps.get_model('core', 'PendingEmailSignup')
    AuthAuditLog = apps.get_model('core', 'AuthAuditLog')
    EmailOTPChallenge = apps.get_model('core', 'EmailOTPChallenge')
    Record = apps.get_model('core', 'Record')
    Certificate = apps.get_model('core', 'Certificate')
    Notification = apps.get_model('core', 'Notification')
    OAuthIdentity = apps.get_model('core', 'OAuthIdentity')
    Institution = apps.get_model('core', 'Institution')
    Company = apps.get_model('core', 'Company')
    CollegeMembership = apps.get_model('core', 'CollegeMembership')
    CompanyMembership = apps.get_model('core', 'CompanyMembership')

    otp_user_ids = (
        AuthAuditLog.objects
        .filter(event_type='signup_email_otp_required', user_id__isnull=False)
        .values_list('user_id', flat=True)
        .distinct()
    )

    for user in User.objects.filter(id__in=otp_user_ids, is_staff=False, is_superuser=False, last_login__isnull=True):
        profile = Profile.objects.filter(user_id=user.id).first()
        if not profile:
            continue
        if profile.email_verified or profile.email_verified_at is not None or profile.phone_verified or profile.auth_provider != 'local':
            continue
        email = (user.email or '').strip().lower()
        if not email or '@' not in email:
            continue
        if AuthAuditLog.objects.filter(
            user_id=user.id,
            event_type__in=[
                'login_success', 'email_verified', 'phone_login',
                'google_auth_created', 'google_auth_logged_in', 'google_auth_linked',
            ],
        ).exists():
            continue
        if (
            Record.objects.filter(user_id=user.id).exists()
            or Certificate.objects.filter(issued_by_id=user.id).exists()
            or Notification.objects.filter(user_id=user.id).exists()
            or OAuthIdentity.objects.filter(user_id=user.id).exists()
            or Institution.objects.filter(owner_id=user.id).exists()
            or Company.objects.filter(created_by_id=user.id).exists()
            or CollegeMembership.objects.filter(user_id=user.id).exists()
            or CompanyMembership.objects.filter(user_id=user.id).exists()
        ):
            continue

        PendingEmailSignup.objects.update_or_create(
            email=email,
            defaults={
                'name': (user.first_name or 'Student')[:150],
                'password_hash': user.password,
                'age': profile.age,
                'guardian_consent': bool(profile.guardian_consent),
                'institution': (profile.institution or '')[:200],
                'organization_kind': '',
                'organization_data': {},
            },
        )
        EmailOTPChallenge.objects.filter(user_id=user.id).update(user=None)
        AuthAuditLog.objects.filter(user_id=user.id).update(user=None)
        user.delete()


class Migration(migrations.Migration):

    dependencies = [
        ('core', '0022_pending_email_signup'),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.RunPython(move_incomplete_otp_users_to_pending, migrations.RunPython.noop),
    ]
