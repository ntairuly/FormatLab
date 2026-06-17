from django.contrib.auth.models import User
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase


class AuthAndFormatTests(APITestCase):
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

    def test_format_endpoint(self):
        response = self.client.post(reverse('format'), {'text': '  hello   world  '}, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['output'], 'hello world')


class ProtectedResourcesTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='tester', password='StrongPass123!')

    def test_profile_requires_auth(self):
        response = self.client.get(reverse('profile'))
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
