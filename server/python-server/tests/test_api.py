import unittest

from fastapi.testclient import TestClient

from app.main import app


class ApiTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app)

    def test_health(self):
        response = self.client.get("/api/python/health")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["status"], "ok")
        self.assertIn(response.json()["qdrant"], {"ok", "unavailable"})

    def test_swagger_uses_public_openapi_url(self):
        docs = self.client.get("/api/python/docs")
        self.assertEqual(docs.status_code, 200)
        self.assertIn("/api/python/openapi.json", docs.text)
        schema = self.client.get("/api/python/openapi.json")
        self.assertEqual(schema.status_code, 200)
        self.assertIn("/api/python/health", schema.json()["paths"])
