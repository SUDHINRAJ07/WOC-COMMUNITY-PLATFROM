import re
from datetime import timedelta
from unittest.mock import patch
from django.contrib.auth.models import User
from django.core import mail
from django.core.cache import cache
from django.test import TestCase, override_settings
from django.utils import timezone
from core.models import Profile, EmailOTPChallenge, PendingEmailSignup, Institution, CollegeMembership, PasswordResetToken
from core.auth_services import MessageDeliveryError


@override_settings(
    EMAIL_BACKEND='django.core.mail.backends.locmem.EmailBackend',
    EMAIL_VERIFICATION_REQUIRED=False,
    EMAIL_SIGNUP_OTP_REQUIRED=True,
)
class SignupEmailOTPTests(TestCase):
    def setUp(self):
        cache.clear()
        self.payload = {
            'name': 'Signup Student',
            'email': 'signup@example.test',
            'password': 'StrongSignup!2026',
            'age': 21,
            'terms': True,
        }

    def test_signup_verification_then_repeated_password_login(self):
        response = self.client.post('/api/register/', self.payload, content_type='application/json')
        self.assertEqual(response.status_code, 201)
        self.assertTrue(response.json()['requires_email_verification'])
        self.assertNotIn('otp', response.json())
        self.assertNotIn('development_verification_url', response.json())
        # Account must NOT exist in User table before OTP verification completes.
        self.assertFalse(User.objects.filter(email=self.payload['email']).exists())
        self.assertTrue(PendingEmailSignup.objects.filter(email=self.payload['email']).exists())

        otp = re.search(r'code is: (\d{6})', mail.outbox[0].body).group(1)
        challenge = EmailOTPChallenge.objects.get(pk=response.json()['challenge_id'])
        self.assertNotEqual(challenge.otp_hash, otp)

        credentials = {'email': self.payload['email'], 'password': self.payload['password']}
        unverified_login = self.client.post('/api/login/', credentials, content_type='application/json')
        self.assertEqual(unverified_login.status_code, 403)
        self.assertTrue(unverified_login.json().get('requires_email_verification'))
        self.assertEqual(unverified_login.json().get('verification_method'), 'otp')
        self.assertEqual(unverified_login.json().get('email'), self.payload['email'])

        bad_login = self.client.post('/api/login/', {'email': self.payload['email'], 'password': 'WrongPassword!2026'}, content_type='application/json')
        self.assertEqual(bad_login.status_code, 400)

        otp_html = mail.outbox[0].alternatives[0][0]
        self.assertIn('https://thewoc.org/', otp_html)
        self.assertNotIn('icon-192.png', otp_html)
        self.assertEqual(mail.outbox[0].reply_to, [])
        self.assertNotIn('localhost', otp_html)
        self.assertNotIn('127.0.0.1', otp_html)
        self.assertEqual(len(mail.outbox[0].attachments), 0)

        verify = {'challenge_id': str(challenge.pk), 'otp': otp, 'email': self.payload['email']}
        self.assertEqual(self.client.post('/api/email/verify-otp/', verify, content_type='application/json').status_code, 200)
        self.assertFalse(PendingEmailSignup.objects.filter(email=self.payload['email']).exists())
        user = User.objects.get(email=self.payload['email'])
        self.assertTrue(user.profile.email_verified)

        welcome_html = mail.outbox[-1].alternatives[0][0]
        self.assertIn('Welcome aboard, Signup Student!', welcome_html)
        self.assertNotIn('icon-192.png', welcome_html)
        self.assertEqual(mail.outbox[-1].reply_to, [])
        self.assertIn('https://thewoc.org/academy/', welcome_html)
        self.assertIn('https://thewoc.org/dashboard/', welcome_html)
        self.assertNotIn('localhost', welcome_html)

        self.assertEqual(self.client.post('/api/email/verify-otp/', verify, content_type='application/json').status_code, 400)
        duplicate_reg = self.client.post('/api/register/', self.payload, content_type='application/json')
        self.assertEqual(duplicate_reg.status_code, 400)
        self.assertIn('already exists', duplicate_reg.json()['error'])

        mail_count = len(mail.outbox)
        for _ in range(2):
            login = self.client.post('/api/login/', credentials, content_type='application/json')
            self.assertEqual(login.status_code, 200)
            self.assertEqual(login.json()['user']['authorization']['dashboard_url'], '/dashboard/')
            self.client.logout()
        self.assertEqual(len(mail.outbox), mail_count)

    def test_abandoned_otp_signup_allows_reregister_and_never_locks_email(self):
        first = self.client.post('/api/register/', self.payload, content_type='application/json')
        self.assertEqual(first.status_code, 201)
        otp1 = re.search(r'code is: (\d{6})', mail.outbox[0].body).group(1)

        # Re-registering within 60s updates pending details and reuses active challenge without mail spam.
        updated_payload = {**self.payload, 'name': 'Updated Student', 'password': 'FreshSignup!2026'}
        within_cooldown = self.client.post('/api/register/', updated_payload, content_type='application/json')
        self.assertEqual(within_cooldown.status_code, 201)
        self.assertEqual(within_cooldown.json()['challenge_id'], first.json()['challenge_id'])
        self.assertEqual(len(mail.outbox), 1)

        # After 60s cooldown, re-registering sends a fresh OTP email without "already exists" error.
        EmailOTPChallenge.objects.filter(email=self.payload['email']).update(created_at=timezone.now() - timedelta(seconds=61))
        retry = self.client.post('/api/register/', updated_payload, content_type='application/json')
        self.assertEqual(retry.status_code, 201)
        self.assertEqual(len(mail.outbox), 2)
        self.assertIn('Hello Updated Student', mail.outbox[1].body)
        otp2 = re.search(r'code is: (\d{6})', mail.outbox[1].body).group(1)

        # Previous OTP1 was invalidated; OTP2 completes account creation with updated credentials.
        self.assertEqual(
            self.client.post('/api/email/verify-otp/', {'email': self.payload['email'], 'challenge_id': first.json()['challenge_id'], 'otp': otp1}, content_type='application/json').status_code,
            400,
        )
        self.assertEqual(
            self.client.post('/api/email/verify-otp/', {'email': self.payload['email'], 'challenge_id': retry.json()['challenge_id'], 'otp': otp2}, content_type='application/json').status_code,
            200,
        )
        user = User.objects.get(email=self.payload['email'])
        self.assertEqual(user.first_name, 'Updated Student')
        self.assertEqual(self.client.post('/api/login/', {'email': self.payload['email'], 'password': 'FreshSignup!2026'}, content_type='application/json').status_code, 200)
        self.client.logout()

        # Only AFTER verification completes is duplicate registration rejected.
        after_complete = self.client.post('/api/register/', updated_payload, content_type='application/json')
        self.assertEqual(after_complete.status_code, 400)

    def test_abandoned_college_otp_signup_reregister_and_verify(self):
        college_payload = {
            'name': 'College Admin',
            'age': 30,
            'email': 'college-otp@example.test',
            'password': 'StrongCollege!2026',
            'terms': True,
            'organization_kind': 'college',
            'organization': {
                'name': 'WOC Test College',
                'city': 'Chennai',
                'website': 'https://college.example.test',
                'contact_email': 'office@college.example.test',
                'contact_phone': '9876543210',
                'registration_reference': 'COL-2026',
            },
        }
        r1 = self.client.post('/api/register/', college_payload, content_type='application/json')
        self.assertEqual(r1.status_code, 201)
        self.assertFalse(User.objects.filter(email='college-otp@example.test').exists())
        self.assertFalse(Institution.objects.filter(name='WOC Test College').exists())

        EmailOTPChallenge.objects.filter(email='college-otp@example.test').update(created_at=timezone.now() - timedelta(seconds=61))
        r2 = self.client.post('/api/register/', {**college_payload, 'name': 'Updated College Admin'}, content_type='application/json')
        self.assertEqual(r2.status_code, 201)
        otp = re.search(r'code is: (\d{6})', mail.outbox[-1].body).group(1)

        self.assertEqual(
            self.client.post('/api/email/verify-otp/', {'email': 'college-otp@example.test', 'challenge_id': r2.json()['challenge_id'], 'otp': otp}, content_type='application/json').status_code,
            200,
        )
        user = User.objects.get(email='college-otp@example.test')
        self.assertEqual(user.first_name, 'Updated College Admin')
        self.assertTrue(CollegeMembership.objects.filter(user=user, institution__name='WOC Test College').exists())
        self.assertEqual(self.client.post('/api/register/', college_payload, content_type='application/json').status_code, 400)

    def test_pending_signup_google_login_claims_without_linking_prompt(self):
        self.assertEqual(
            self.client.post('/api/register/', {**self.payload, 'email': 'switch-google@example.test'}, content_type='application/json').status_code,
            201,
        )
        self.assertTrue(PendingEmailSignup.objects.filter(email='switch-google@example.test').exists())
        with self.settings(DEBUG=True, AUTH_TEST_MODE=True):
            res = self.client.post('/api/auth/google/', {'id_token': 'mock-google-token:switch-google@example.test:sub-switch-1:Google Owner'}, content_type='application/json')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.json()['action'], 'created')
        self.assertFalse(PendingEmailSignup.objects.filter(email='switch-google@example.test').exists())

    def test_code_cannot_verify_a_different_email(self):
        response = self.client.post('/api/register/', self.payload, content_type='application/json')
        otp = re.search(r'code is: (\d{6})', mail.outbox[0].body).group(1)
        response = self.client.post('/api/email/verify-otp/', {'challenge_id': response.json()['challenge_id'], 'otp': otp, 'email': 'another@example.test'}, content_type='application/json')
        self.assertEqual(response.status_code, 403)
        self.assertFalse(User.objects.filter(email=self.payload['email']).exists())
        self.assertTrue(PendingEmailSignup.objects.filter(email=self.payload['email']).exists())

    def test_existing_account_not_forced_to_verify(self):
        user = User.objects.create_user(username='old@example.test', email='old@example.test', password='ExistingPass!2026')
        Profile.objects.create(user=user, roles=['student'], email_verified=False)
        self.assertEqual(self.client.post('/api/login/', {'email': user.email, 'password': 'ExistingPass!2026'}, content_type='application/json').status_code, 200)

    def test_invalid_email_creates_no_account(self):
        for email in ['bad@', 'bad@invalid..com', 'not-an-email']:
            self.assertEqual(self.client.post('/api/register/', {**self.payload, 'email': email}, content_type='application/json').status_code, 400)
        self.assertFalse(User.objects.exists())
        self.assertFalse(PendingEmailSignup.objects.exists())

    def test_delivery_failure_and_resend_cooldown(self):
        with patch('core.views.send_email_otp', side_effect=MessageDeliveryError('Provider failure')):
            response = self.client.post('/api/register/', self.payload, content_type='application/json')
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()['delivery_status'], 'failed')
        self.assertFalse(EmailOTPChallenge.objects.filter(consumed_at__isnull=True).exists())
        self.assertEqual(self.client.post('/api/email/resend-otp/', {'email': self.payload['email']}, content_type='application/json').status_code, 429)

        # After cooldown elapses, resend succeeds cleanly for the pending signup.
        EmailOTPChallenge.objects.filter(email=self.payload['email']).update(created_at=timezone.now() - timedelta(seconds=61))
        resend = self.client.post('/api/email/resend-otp/', {'email': self.payload['email']}, content_type='application/json')
        self.assertEqual(resend.status_code, 200)
        otp = re.search(r'code is: (\d{6})', mail.outbox[-1].body).group(1)
        self.assertEqual(
            self.client.post('/api/email/verify-otp/', {'email': self.payload['email'], 'challenge_id': resend.json()['challenge_id'], 'otp': otp}, content_type='application/json').status_code,
            200,
        )
        self.assertTrue(User.objects.filter(email=self.payload['email']).exists())

    def test_password_reset_case_insensitive_lightweight_production_email_and_retry(self):
        user = User.objects.create_user(username='ResetCaseUser', email='Mixed.Student@Example.Test', password='OldPassword!2026', first_name='Aarav <WOC>')
        Profile.objects.create(user=user, roles=['student'], email_verified=True)

        # Failed SMTP delivery must return 503 and NOT create a phantom 60s cooldown token.
        with patch('core.auth_services.safe_send_mail', return_value=False):
            failed = self.client.post('/api/password-reset/request/', {'email': 'mixed.student@example.test'}, content_type='application/json')
        self.assertEqual(failed.status_code, 503)
        self.assertFalse(PasswordResetToken.objects.filter(user=user).exists())

        # Immediate retry in production mode must succeed, match case-insensitively,
        # avoid spam triggers (icon-192.png / footer promo links / reply_to / localhost links),
        # and confirm reset with the delivered token.
        mail.outbox.clear()
        with self.settings(DEBUG=False, FRONTEND_URL='http://localhost:4317', PUBLIC_WEBSITE_URL='https://thewoc.org'):
            res = self.client.post('/api/password-reset/request/', {'email': 'MIXED.STUDENT@EXAMPLE.TEST'}, content_type='application/json')
        self.assertEqual(res.status_code, 200)
        self.assertNotIn('development_reset_url', res.json())
        self.assertEqual(len(mail.outbox), 1)
        msg = mail.outbox[0]
        self.assertEqual(msg.to, ['Mixed.Student@example.test'])
        self.assertEqual(msg.reply_to, [])
        reset_html = msg.alternatives[0][0]
        self.assertIn('https://thewoc.org/reset-password/?token=', reset_html)
        self.assertEqual(reset_html.count('<a '), 1)
        self.assertIn('Hello Aarav &lt;WOC&gt;,', reset_html)
        self.assertNotIn('icon-192.png', reset_html)
        self.assertNotIn('THE WOC Website', reset_html)
        self.assertNotIn('If the button above', reset_html)
        self.assertNotIn('localhost', reset_html)
        self.assertNotIn('127.0.0.1', reset_html)

        m = re.search(r'https://thewoc\.org/reset-password/\?token=([^\s<"]+)', msg.body)
        self.assertIsNotNone(m)
        confirm = self.client.post(
            '/api/password-reset/confirm/',
            {'token': m.group(1), 'password': 'BrandNewReset!2026', 'confirm_password': 'BrandNewReset!2026'},
            content_type='application/json',
        )
        self.assertEqual(confirm.status_code, 200)
        user.refresh_from_db()
        self.assertTrue(user.check_password('BrandNewReset!2026'))
