import json
from pathlib import Path
from django.core.management.base import BaseCommand
from django.db import transaction
from core.models import Program

class Command(BaseCommand):
 help='Add technical Academy courses without replacing existing courses, prices or enrolments.'
 @transaction.atomic
 def handle(self,*args,**kwargs):
  source=Path(__file__).resolve().parents[4]/'frontend'/'data'/'technical-courses.json'
  created=0
  for row in json.loads(source.read_text(encoding='utf-8')):
   slug=row['slug'];defaults={k:v for k,v in row.items() if k!='slug'}
   obj,new=Program.objects.get_or_create(slug=slug,defaults={**defaults,'sample':True,'verified':False})
   if new:created+=1
   elif obj.module=='academy':
    obj.details={**obj.details,**row['details']};obj.save(update_fields=['details'])
  self.stdout.write(self.style.SUCCESS(f'{created} courses added; existing account, course and enrolment records preserved.'))
