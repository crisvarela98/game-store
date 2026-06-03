import { initializeApp } from 'https://www.gstatic.com/firebasejs/9.22.0/firebase-app.js';
import { getStorage, ref, uploadBytesResumable, getDownloadURL } from 'https://www.gstatic.com/firebasejs/9.22.0/firebase-storage.js';
import { getFirestore, collection, addDoc, query, orderBy, onSnapshot, updateDoc, doc, increment, serverTimestamp } from 'https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore.js';
import { getAuth, signInAnonymously } from 'https://www.gstatic.com/firebasejs/9.22.0/firebase-auth.js';
import { firebaseConfig } from './firebase-config.js';

// Inicializa Firebase
const app = initializeApp(firebaseConfig);
const storage = getStorage(app);
const db = getFirestore(app);
const auth = getAuth(app);

// Autenticación anónima para permitir subir sin exponer credenciales
signInAnonymously(auth).catch(console.error);

const uploadForm = document.getElementById('uploadForm');
const uploadStatus = document.getElementById('uploadStatus');
const adminBtn = document.getElementById('adminBtn');
const adminModal = document.getElementById('adminModal');
const adminSubmit = document.getElementById('adminSubmit');
const adminCancel = document.getElementById('adminCancel');
const adminPassword = document.getElementById('adminPassword');
const uploadFormContainer = document.getElementById('uploadFormContainer');
const uploadHiddenHint = document.getElementById('uploadHiddenHint');
const closeAdmin = document.getElementById('closeAdmin');

// Cliente: contraseña simple para mostrar el panel admin. NOTA: esto es solo UX; no es seguro.
const CLIENT_ADMIN_PASSWORD = 'varela123';

adminBtn.addEventListener('click', () => {
  adminModal.classList.remove('hidden');
});
adminCancel.addEventListener('click', () => {
  adminModal.classList.add('hidden');
  adminPassword.value = '';
});
adminSubmit.addEventListener('click', () => {
  if (adminPassword.value === CLIENT_ADMIN_PASSWORD) {
    adminModal.classList.add('hidden');
    uploadFormContainer.classList.remove('hidden');
    uploadHiddenHint.classList.add('hidden');
    adminPassword.value = '';
  } else {
    alert('Contraseña incorrecta');
  }
});
closeAdmin.addEventListener('click', () => {
  uploadFormContainer.classList.add('hidden');
  uploadHiddenHint.classList.remove('hidden');
});

uploadForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = document.getElementById('title').value.trim();
  const description = document.getElementById('description').value.trim();
  const categoriesSelect = document.getElementById('categories');
  const categories = categoriesSelect ? Array.from(categoriesSelect.selectedOptions).map(o => o.value) : [];
  const packageName = document.getElementById('packageName').value.trim();
  const versionName = document.getElementById('versionName').value.trim();
  const imageFile = document.getElementById('image').files[0];
  const apkFile = document.getElementById('apk').files[0];
  if (!title || !imageFile || !apkFile) return alert('Completa los campos obligatorios');

  uploadStatus.textContent = 'Subiendo imagen...';

  // Subir imagen
  const imgRef = ref(storage, `images/${Date.now()}_${imageFile.name}`);
  await uploadBytesResumable(imgRef, imageFile);
  const imageUrl = await getDownloadURL(imgRef);

  uploadStatus.textContent = 'Subiendo APK...';
  const apkRef = ref(storage, `apks/${Date.now()}_${apkFile.name}`);
  await uploadBytesResumable(apkRef, apkFile);
  const apkUrl = await getDownloadURL(apkRef);

  // Guardar metadatos en Firestore
  await addDoc(collection(db, 'games'), {
    title,
    description,
    categories,
    packageName,
    versionName,
    imageUrl,
    apkUrl,
    ratingSum: 0,
    ratingCount: 0,
    downloads: 0,
    createdAt: serverTimestamp()
  });

  uploadStatus.textContent = 'Subida completada.';
  uploadForm.reset();
});

// Renderizar lista en tiempo real
const gamesEl = document.getElementById('games');
const q = query(collection(db, 'games'), orderBy('createdAt', 'desc'));
onSnapshot(q, (snap) => {
  gamesEl.innerHTML = '';
  snap.forEach(docSnap => {
    const data = docSnap.data();
    const id = docSnap.id;
    const avg = data.ratingCount ? (data.ratingSum / data.ratingCount).toFixed(1) : '—';

    const div = document.createElement('div');
    div.className = 'game';
    const cats = data.categories && data.categories.length ? `<div class="meta-row">Categorías: ${data.categories.join(', ')}</div>` : '';
    const pkg = data.packageName || '';
    const ver = data.versionName || '';

    div.innerHTML = `
      <img src="${data.imageUrl}" alt="${data.title}" />
      <div class="meta">
        <h3>${data.title}</h3>
        <p>${data.description || ''}</p>
        ${cats}
        <div class="meta-row">${pkg ? `Package: ${pkg}` : ''} ${ver ? ` — v${ver}` : ''}</div>
        <div class="meta-row">
          <span>Valoración: <span class="rating">${avg}</span> (${data.ratingCount || 0})</span>
          <button class="small-btn" data-id="${id}" data-apk="${data.apkUrl}">Descargar</button>
        </div>
        <div class="meta-row">
          <label>Valorar:
            <select data-rating-id="${id}">
              <option value="">-</option>
              <option value="1">1</option>
              <option value="2">2</option>
              <option value="3">3</option>
              <option value="4">4</option>
              <option value="5">5</option>
            </select>
          </label>
        </div>
      </div>
    `;

    gamesEl.appendChild(div);
  });

  // attach handlers (after DOM created)
  document.querySelectorAll('.small-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const id = btn.dataset.id;
      const apk = btn.dataset.apk;
      // incrementar contador de descargas
      const refDoc = doc(db, 'games', id);
      await updateDoc(refDoc, { downloads: increment(1) });
      // iniciar descarga
      window.location = apk;
    });
  });

  document.querySelectorAll('select[data-rating-id]').forEach(sel => {
    sel.addEventListener('change', async (e) => {
      const score = parseInt(sel.value, 10);
      if (!score) return;
      const id = sel.getAttribute('data-rating-id');
      const refDoc = doc(db, 'games', id);
      await updateDoc(refDoc, { ratingSum: increment(score), ratingCount: increment(1) });
      sel.value = '';
    });
  });
});
