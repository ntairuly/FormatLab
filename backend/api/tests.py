from django.contrib.auth.models import User
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from api.models import Project, StoryPrompt


class AuthTests(APITestCase):
    def test_register_and_login(self):
        response = self.client.post(
            reverse('register'),
            {
                'username': 'demo_user',
                'email': 'demo@example.com',
                'password': 'StrongPass123!',
                'confirm_password': 'StrongPass123!',
            },
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn('access', response.data)

    def test_profile_requires_auth(self):
        response = self.client.get(reverse('profile'))
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_profile_with_auth(self):
        User.objects.create_user(username='writer', password='StrongPass123!')
        login = self.client.post(
            reverse('login'),
            {'username': 'writer', 'password': 'StrongPass123!'},
            format='json',
        )
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {login.data["access"]}')
        response = self.client.get(reverse('profile'))
        self.assertEqual(response.status_code, status.HTTP_200_OK)


class WriterToolkitTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='writer', password='StrongPass123!')
        login = self.client.post(
            reverse('login'),
            {'username': 'writer', 'password': 'StrongPass123!'},
            format='json',
        )
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {login.data["access"]}')
        StoryPrompt.objects.create(
            setting='a misty valley',
            protagonist='a reluctant cartographer',
            inciting_incident='a map that redraws itself each dawn',
        )

    def test_create_project_and_character(self):
        project_response = self.client.post(
            reverse('project-list'),
            {'title': 'My Novel', 'current_text': 'Chapter one.'},
            format='json',
        )
        self.assertEqual(project_response.status_code, status.HTTP_201_CREATED)
        project_id = project_response.data['id']

        character_response = self.client.post(
            reverse('character-list'),
            {
                'project': project_id,
                'name': 'Elena',
                'story_preview': 'A cartographer who hears the tide.',
                'age': '29',
                'archetype': 'Seeker',
                'avatar_index': 2,
            },
            format='json',
        )
        self.assertEqual(character_response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(character_response.data['name'], 'Elena')

    def test_story_prompt_generate(self):
        response = self.client.get(reverse('story-prompt-generate'), {'random_seed': 'false', 'carbon': '0'})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('prompt', response.data)
        self.assertTrue(response.data['prompt'])

    def test_export_rtf(self):
        response = self.client.post(
            reverse('export'),
            {'text': 'Hello world', 'type': 'rtf'},
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn(b'rtf1', response.content)

    def test_projects_scoped_to_user(self):
        Project.objects.create(user=self.user, title='Mine')
        other = User.objects.create_user(username='other', password='StrongPass123!')
        Project.objects.create(user=other, title='Theirs')
        response = self.client.get(reverse('project-list'))
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['title'], 'Mine')
