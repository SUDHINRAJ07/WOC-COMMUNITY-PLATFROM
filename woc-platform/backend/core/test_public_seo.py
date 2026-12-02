from django.test import TestCase
from django.contrib.auth.models import User
from django.utils import timezone
from core.models import Institution, CampusEvent

class PublicSEOEventsTests(TestCase):
 def setUp(self):
  self.owner=User.objects.create_user(username='seo-owner')
  self.college=Institution.objects.create(name='Public Test College',city='Chennai',owner=self.owner,approval_status='approved',contact_email='college@example.test')
  self.event=CampusEvent.objects.create(institution=self.college,created_by=self.owner,title='Public Workshop',description='Learn together',venue='Campus Hall',event_date=timezone.now(),visibility='public',organizer_name='Student Club')
 def test_anonymous_public_projection_and_private_fields_excluded(self):
  r=self.client.get(f'/api/public/events/{self.event.pk}/');self.assertEqual(r.status_code,200)
  self.assertEqual(r.json()['title'],'Public Workshop')
  for field in ['created_by','organizer_contact','moderation_note','my_registration','registered_count','participants']:
   self.assertNotIn(field,r.json())
 def test_private_suspended_and_unapproved_events_are_not_public(self):
  for field,value in [('visibility','college'),('status','suspended')]:
   original=getattr(self.event,field);setattr(self.event,field,value);self.event.save()
   self.assertEqual(self.client.get(f'/api/public/events/{self.event.pk}/').status_code,404)
   self.assertEqual(self.client.get('/api/public/events/').json()['count'],0)
   setattr(self.event,field,original);self.event.save()
  self.college.approval_status='suspended';self.college.save()
  self.assertEqual(self.client.get(f'/api/public/events/{self.event.pk}/').status_code,404)
 def test_public_api_is_read_only_and_sample_records_identified(self):
  self.assertEqual(self.client.post('/api/public/events/',{},content_type='application/json').status_code,405)
  self.college.contact_email='college@woc-demo.test';self.college.save()
  self.assertTrue(self.client.get(f'/api/public/events/{self.event.pk}/').json()['sample'])
 def test_unknown_record_returns_404(self):
  self.assertEqual(self.client.get('/api/public/events/00000000-0000-0000-0000-000000000000/').status_code,404)
