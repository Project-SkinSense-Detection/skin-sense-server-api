import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

const serviceAccount = {
  type: 'service_account',
  project_id: process.env.FIREBASE_PROJECT_ID,
  private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID,
  private_key: process.env.FIREBASE_PRIVATE_KEY,
  client_email: process.env.FIREBASE_CLIENT_EMAIL,
  client_id: process.env.FIREBASE_CLIENT_ID,
  auth_uri: 'https://accounts.google.com/o/oauth2/auth',
  token_uri: 'https://oauth2.googleapis.com/token',
  auth_provider_x509_cert_url: 'https://www.googleapis.com/oauth2/v1/certs',
  client_x509_cert_url: process.env.FIREBASE_CLIENT_X509,
  universe_domain: 'googleapis.com',
};

initializeApp({
  credential: cert(serviceAccount),
});

const db = getFirestore();

async function testConnection() {
  try {
    const usersRef = db.collection('users');
    const snapshot = await usersRef.limit(2).get();

    console.log(`Koneksi berhasil, ditemukan data:\n`);
    snapshot.forEach((doc) => {
      console.log(`ID: ${doc.id}`);
      console.log('Data: ', doc.data());
      console.log('---');
    });
  } catch (error) {
    console.error('Gagal terhubung ke Firestore: ', error.message);
  }
}

testConnection();

export default db;
