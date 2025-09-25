document.addEventListener('DOMContentLoaded', () => {
    // 🚨 PASTE YOUR FIREBASE CONFIGURATION OBJECT HERE 🚨
  /*  const firebaseConfig = {
        apiKey: "YOUR_API_KEY",
        authDomain: "YOUR_AUTH_DOMAIN",
        projectId: "YOUR_PROJECT_ID",
        storageBucket: "YOUR_STORAGE_BUCKET",
        messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
        appId: "YOUR_APP_ID"
    };
*/

const firebaseConfig = {
  apiKey: "AIzaSyBknXovXmhG4hYSuWR0BkK-lwPJV8BGzTw",
  authDomain: "innovoult.firebaseapp.com",
  projectId: "innovoult",
  storageBucket: "innovoult.firebasestorage.app",
  messagingSenderId: "301857931103",
  appId: "1:301857931103:web:98316e5b6112714f81c0ea",
  measurementId: "G-8HHB8H47SQ"
};
    // Initialize Firebase
    firebase.initializeApp(firebaseConfig);
    const auth = firebase.auth();

    // DOM Elements
    const authContainer = document.getElementById('auth-container');
    const appContainer = document.getElementById('app-container');
    const loginBtn = document.getElementById('login-btn');
    const signupBtn = document.getElementById('signup-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const authError = document.getElementById('auth-error');

    const homeScreen = document.getElementById('home-screen');
    const detailScreen = document.getElementById('detail-screen');
    const assetsGrid = document.getElementById('assets-grid');
    const addAssetBtn = document.getElementById('add-asset-btn');
    const backToHomeBtn = document.getElementById('back-to-home-btn');
    const assetDetailContent = document.getElementById('asset-detail-content');

    const addAssetModal = document.getElementById('add-asset-modal');
    const saveAssetBtn = document.getElementById('save-asset-btn');
    const cancelAssetBtn = document.getElementById('cancel-asset-btn');
    const newAssetNameInput = document.getElementById('new-asset-name');
    const newAssetCategorySelect = document.getElementById('new-asset-category');

    let assets = [];
    let currentAssetId = null;

    // --- AUTHENTICATION --- //

    auth.onAuthStateChanged(user => {
        if (user) {
            // User is signed in
            authContainer.classList.add('hidden');
            appContainer.classList.remove('hidden');
            loadAssets();
        } else {
            // User is signed out
            authContainer.classList.remove('hidden');
            appContainer.classList.add('hidden');
        }
    });

    loginBtn.addEventListener('click', () => {
        const email = emailInput.value;
        const password = passwordInput.value;
        auth.signInWithEmailAndPassword(email, password)
            .catch(error => {
                authError.textContent = error.message;
            });
    });

    signupBtn.addEventListener('click', () => {
        const email = emailInput.value;
        const password = passwordInput.value;
        auth.createUserWithEmailAndPassword(email, password)
            .catch(error => {
                authError.textContent = error.message;
            });
    });

    logoutBtn.addEventListener('click', () => {
        auth.signOut();
    });

    // --- LOCAL STORAGE & DATA HANDLING --- //

    const getLocalStorageKey = () => {
        const user = auth.currentUser;
        return user ? `myAssetsVault_${user.uid}` : null;
    };

    const loadAssets = () => {
        const key = getLocalStorageKey();
        if (!key) return;
        const data = localStorage.getItem(key);
        assets = data ? JSON.parse(data) : [];
        renderAssets();
    };

    const saveAssets = () => {
        const key = getLocalStorageKey();
        if (!key) return;
        localStorage.setItem(key, JSON.stringify(assets));
    };

    // --- UI RENDERING & NAVIGATION --- //

    const categoryIcons = {
        Electronics: '💻',
        Vehicles: '🚗',
        Properties: '🏠',
        Investments: '📈',
        Education: '🎓',
        Other: '📁'
    };

    const renderAssets = () => {
        assetsGrid.innerHTML = '';
        if (assets.length === 0) {
            assetsGrid.innerHTML = `<p>No assets yet. Click the '+' button to add one!</p>`;
        }
        assets.forEach(asset => {
            const card = document.createElement('div');
            card.className = 'asset-card';
            card.dataset.id = asset.id;
            card.innerHTML = `
                <div class="asset-icon">${categoryIcons[asset.category] || '📁'}</div>
                <div class="asset-name">${asset.name}</div>
            `;
            card.addEventListener('click', () => showDetailScreen(asset.id));
            assetsGrid.appendChild(card);
        });
    };

    const showHomeScreen = () => {
        detailScreen.classList.add('hidden');
        homeScreen.classList.remove('hidden');
        currentAssetId = null;
    };

    const showDetailScreen = (assetId) => {
        currentAssetId = assetId;
        const asset = assets.find(a => a.id === assetId);
        if (!asset) return;

        assetDetailContent.innerHTML = `
            <div class="detail-header">
                <div class="asset-icon">${categoryIcons[asset.category] || '📁'}</div>
                <h3>${asset.name}</h3>
            </div>
            <div id="document-list"></div>
            <form id="upload-form">
                <h4>Add Document</h4>
                <input type="text" id="new-doc-name" placeholder="Document Name (e.g., Bill)" required>
                <input type="file" id="new-doc-file" required>
                <button type="submit">Upload</button>
            </form>
        `;

        renderDocuments(asset);

        const uploadForm = document.getElementById('upload-form');
        uploadForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const docName = document.getElementById('new-doc-name').value;
            const docFile = document.getElementById('new-doc-file').files[0];
            // In a real app, you'd upload the file. Here, we just save its name.
            if (docName && docFile) {
                const newDoc = {
                    id: Date.now(),
                    name: docName,
                    fileName: docFile.name
                };
                asset.documents.push(newDoc);
                saveAssets();
                renderDocuments(asset);
                uploadForm.reset();
            }
        });

        homeScreen.classList.add('hidden');
        detailScreen.classList.remove('hidden');
    };

    const renderDocuments = (asset) => {
        const documentList = document.getElementById('document-list');
        documentList.innerHTML = '';
        if (asset.documents.length === 0) {
            documentList.innerHTML = '<p>No documents for this asset yet.</p>';
        }
        asset.documents.forEach(doc => {
            const docCard = document.createElement('div');
            docCard.className = 'document-card';
            docCard.innerHTML = `
                <div class="document-info">
                    <strong>${doc.name}</strong>
                    <span>File: ${doc.fileName}</span>
                </div>
                <button class="delete-doc-btn" data-doc-id="${doc.id}">X</button>
            `;
            docCard.querySelector('.delete-doc-btn').addEventListener('click', (e) => {
                const docId = Number(e.target.dataset.docId);
                asset.documents = asset.documents.filter(d => d.id !== docId);
                saveAssets();
                renderDocuments(asset);
            });
            documentList.appendChild(docCard);
        });
    };

    // --- EVENT LISTENERS FOR ACTIONS --- //

    addAssetBtn.addEventListener('click', () => {
        addAssetModal.classList.remove('hidden');
    });

    cancelAssetBtn.addEventListener('click', () => {
        addAssetModal.classList.add('hidden');
        newAssetNameInput.value = '';
    });

    saveAssetBtn.addEventListener('click', () => {
        const name = newAssetNameInput.value.trim();
        const category = newAssetCategorySelect.value;
        if (name) {
            const newAsset = {
                id: Date.now(),
                name: name,
                category: category,
                documents: []
            };
            assets.push(newAsset);
            saveAssets();
            renderAssets();
            addAssetModal.classList.add('hidden');
            newAssetNameInput.value = '';
        }
    });

    backToHomeBtn.addEventListener('click', showHomeScreen);
});