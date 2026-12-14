from django.contrib import admin
from django.urls import path
from core import views as v
from core.competition_views import register_hackathon, register_team
from core import firebase_views as fv
from core import organization_views as organizations
from core import opportunity_views as opps
from core import super_admin_views as super_admin
from core import college_views as college
from core import student_views as student
from core import engagement_views as engagement
from django_otp.admin import OTPAdminSite
admin.site.__class__=OTPAdminSite
urlpatterns=[
 path('api/freedom-competition/register/',register_team),
 path('api/hackathon-competition/register/',register_hackathon),
 path('api/profile/suggestions/',student.profile_suggestions),
 path('api/student/profile/files/<str:kind>/',student.student_profile_file),
 path('api/onboarding/<str:kind>/<str:pk>/document/',organizations.organization_document),
 path('api/super-admin/accounts/',super_admin.super_admin_accounts),
 path('admin/',admin.site.urls),
 path('api/health/',v.health),
 path('api/csrf/',v.csrf),
 path('api/register/',v.register),
 path('api/login/',v.sign_in),
 path('api/verify/',v.verify),
 path('api/resend-verification/',v.resend_verification),
 path('api/email/send-otp/',v.send_email_otp_view),
 path('api/email/resend-otp/',v.send_email_otp_view),
 path('api/email/verify-otp/',v.verify_email_otp_view),
 path('api/phone/firebase-verify/',fv.link_phone),
 path('api/auth/firebase-phone/',fv.phone_login),
 path('api/phone/send-otp/',v.send_phone_otp),
 path('api/auth/phone/',v.phone_auth),
 path('api/phone/verify-otp/',v.verify_phone_otp),
 path('api/phone/resend-otp/',v.resend_phone_otp),
 path('api/auth/google/url/',v.google_auth_url),
 path('api/auth/google/',v.google_auth),
 path('api/password-reset/request/',v.request_password_reset),
 path('api/password-reset/confirm/',v.confirm_password_reset),
 path('api/logout/',v.sign_out),
 path('api/me/',v.me),
 path('api/access/',organizations.access),
 path('api/onboarding/college/',organizations.college_onboarding),
 path('api/onboarding/company/',organizations.company_onboarding),
 path('api/organizations/colleges/',organizations.colleges),
 path('api/organizations/colleges/<int:pk>/',organizations.college_detail),
 path('api/organizations/companies/',organizations.companies),
 path('api/organizations/companies/<uuid:pk>/',organizations.company_detail),
 path('api/company/partnerships/',opps.company_partnerships),
 path('api/company/profile/',opps.company_profile),
 path('api/company/dashboard/',opps.company_dashboard),
 path('api/company/opportunities/',opps.company_opportunities),
 path('api/company/opportunities/<uuid:pk>/',opps.company_opportunity_detail),
 path('api/company/opportunities/<uuid:pk>/submit/',opps.company_opportunity_submit),
 path('api/company/opportunities/<uuid:pk>/close/',opps.company_opportunity_close),
 path('api/college/dashboard/',college.college_dashboard),
 path('api/college/profile/',college.college_profile),
 path('api/college/students/',college.college_students),
 path('api/college/students/<int:membership_id>/review/',college.college_student_review),
 path('api/college/batches/',college.college_batches),
 path('api/college/batches/<uuid:pk>/',college.college_batch_detail),
 path('api/college/batches/<uuid:pk>/enroll/',college.college_batch_enroll),
 path('api/college/placements/',college.college_placements),
 path('api/college/placements/<uuid:pk>/',college.college_placement_detail),
 path('api/college/partnerships/',college.college_partnerships),
 path('api/college/partnerships/<uuid:pk>/',college.college_partnership_detail),
 path('api/college/catalog/',college.college_catalog),
 path('api/college/events/',engagement.college_events),
 path('api/college/events/<uuid:pk>/',engagement.college_event_detail),
 path('api/college/events/<uuid:pk>/participants/<uuid:reg_id>/',engagement.college_event_participant_update),
 path('api/college/clubs/',engagement.college_clubs),
 path('api/college/clubs/<uuid:pk>/',engagement.college_club_detail),
 path('api/college/clubs/<uuid:pk>/members/<uuid:membership_id>/review/',engagement.college_club_member_review),
 path('api/college/leadership/',engagement.college_leadership),
 path('api/college/leadership/<uuid:pk>/revoke/',engagement.college_leadership_revoke),
 path('api/college/announcements/',engagement.college_announcements),
 path('api/college/engagement/stats/',engagement.college_engagement_stats),
 path('api/student/dashboard/',student.student_dashboard),
 path('api/student/profile/',student.student_profile),
 path('api/student/colleges/',student.student_colleges),
 path('api/student/colleges/request/',student.student_college_request),
 path('api/student/colleges/leave/',student.student_college_leave),
 path('api/student/batches/',student.student_batches),
 path('api/student/opportunities/saved/',student.student_saved_opportunities),
 path('api/student/opportunities/<uuid:pk>/save/',student.student_opportunity_save),
 path('api/student/opportunities/applications/',student.student_opportunity_applications),
 path('api/student/opportunities/<uuid:pk>/track/',student.student_opportunity_track),
 path('api/student/certificates/',student.student_certificates),
 path('api/student/engagement/',engagement.student_engagement_overview),
 path('api/student/events/<uuid:pk>/register/',engagement.student_event_register),
 path('api/student/events/<uuid:pk>/cancel/',engagement.student_event_cancel),
 path('api/student/clubs/<uuid:pk>/join/',engagement.student_club_join),
 path('api/student/clubs/<uuid:pk>/leave/',engagement.student_club_leave),
 path('api/student/leadership/announcements/',engagement.student_leader_post_announcement),
 path('api/super-admin/overview/',super_admin.super_admin_overview),
 path('api/super-admin/engagement/',engagement.super_admin_engagement_overview),
 path('api/super-admin/engagement/moderate/',engagement.super_admin_moderate_engagement),
 path('api/super-admin/approvals/organizations/',super_admin.super_admin_organizations),
 path('api/super-admin/approvals/organizations/<str:kind>/<str:pk>/review/',super_admin.super_admin_review_organization),
 path('api/super-admin/approvals/opportunities/',super_admin.super_admin_opportunities),
 path('api/super-admin/approvals/opportunities/<uuid:pk>/review/',super_admin.super_admin_review_opportunity),
 path('api/opportunities/',opps.public_opportunities),
 path('api/opportunities/<uuid:pk>/',opps.public_opportunity_detail),
 path('api/programs/',v.catalogue),
 path('api/records/',v.records),
 path('api/learning/<uuid:pk>/',v.learning),
 path('api/notifications/',v.notifications),
 path('api/enquiries/',v.enquiry),
 path('api/admin/records/',v.admin_records),
 path('api/certificates/<uuid:pk>/',v.certificate)
]

from core import opportunity_email_views
urlpatterns += [path("api/student/opportunities/<uuid:pk>/apply/",opportunity_email_views.apply_by_email)]

urlpatterns += [path("api/campus/events/<uuid:pk>/poster/",engagement.event_poster)]

# Public SEO projections reuse the same organization visibility constraints.
from core import public_content_views
urlpatterns += [path('api/public/events/', public_content_views.public_events), path('api/public/events/<uuid:pk>/', public_content_views.public_event_detail)]
