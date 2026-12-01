import unittest
from unittest.mock import Mock, patch

from app.db.qdrant import ensure_collection


class QdrantAdapterTest(unittest.TestCase):
    @patch("app.db.qdrant.VectorParams")
    @patch("app.db.qdrant.Distance")
    def test_collection_setup_is_idempotent(self, distance, vector_params):
        client = Mock()
        client.get_collections.return_value.collections = []
        self.assertTrue(ensure_collection(client))
        client.create_collection.assert_called_once()

        existing = Mock()
        existing.name = "helo_profiles"
        client.get_collections.return_value.collections = [existing]
        self.assertFalse(ensure_collection(client))
