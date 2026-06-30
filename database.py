from firebase_config import db
from google.cloud.firestore_v1.base_query import FieldFilter
import time

class DataEngine:
    @staticmethod
    def create_document(collection: str, doc_id: str, data: dict) -> dict:
        data["created_at"] = time.time()
        data["updated_at"] = time.time()
        db.collection(collection).document(doc_id).set(data)
        return data

    @staticmethod
    def get_document(collection: str, doc_id: str) -> dict or None:
        ref = db.collection(collection).document(doc_id).get()
        return ref.to_dict() if ref.exists else None

    @staticmethod
    def update_document(collection: str, doc_id: str, data: dict) -> bool:
        ref = db.collection(collection).document(doc_id)
        if not ref.get().exists:
            return False
        data["updated_at"] = time.time()
        ref.update(data)
        return True

    @staticmethod
    def query_user_records(collection: str, user_id: str) -> list:
        docs = db.collection(collection).where(filter=FieldFilter("user_id", "==", user_id)).stream()
        results = []
        for d in docs:
            payload = d.to_dict()
            payload["id"] = d.id
            results.append(payload)
        return results

    @staticmethod
    def delete_document(collection: str, doc_id: str) -> bool:
        ref = db.collection(collection).document(doc_id)
        if not ref.get().exists:
            return False
        ref.delete()
        return True