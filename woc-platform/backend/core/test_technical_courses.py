from io import StringIO
from django.core.management import call_command
from django.contrib.auth.models import User
from django.test import TestCase
from core.models import Program,Record,Profile

class TechnicalCourseTests(TestCase):
 def test_repeat_seed_preserves_existing_course_price_and_enrolment(self):
  user=User.objects.create_user(username='course-student')
  course=Program.objects.create(slug='python-full-stack',module='academy',title='Existing title',category='Development',fee=1999,details={'custom':'preserve'})
  record=Record.objects.create(user=user,program=course,status='enrolled',data={'lessons':[0]})
  call_command('seed_technical_courses',stdout=StringIO());call_command('seed_technical_courses',stdout=StringIO())
  course.refresh_from_db();record.refresh_from_db()
  self.assertEqual(Program.objects.count(),11);self.assertEqual(course.fee,1999);self.assertEqual(course.title,'Existing title');self.assertEqual(course.details['custom'],'preserve');self.assertEqual(record.data['lessons'],[0])
  self.assertEqual(len(course.details['lessons']),3)
 def test_new_free_course_works_with_existing_learning_endpoint(self):
  call_command('seed_technical_courses',stdout=StringIO())
  user=User.objects.create_user(username='learner');Profile.objects.create(user=user)
  course=Program.objects.get(slug='api-fundamentals');record=Record.objects.create(user=user,program=course,status='enrolled',data={})
  self.client.force_login(user)
  for index in range(3):
   r=self.client.post(f'/api/learning/{record.pk}/',{'action':'lesson','lesson':index},content_type='application/json');self.assertEqual(r.status_code,200)
  record.refresh_from_db();self.assertEqual(record.data['lessons'],[0,1,2]);self.assertEqual(course.fee,0)
