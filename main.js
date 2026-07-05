// ============================================================
//  BOOKSHELF APP — main.js
//  Vanilla JavaScript | localStorage | DOM Manipulation
// ============================================================

// Constants
const STORAGE_KEY = 'BOOKSHELF_APP_DATA';
const RENDER_EVENT = 'bookshelf:render';

// State
let books = [];
let currentSearchQuery = '';
let editingBookId = null;
let pendingDeleteId = null;

// Utility: Local Storage

function isStorageAvailable() {
    if (typeof Storage === 'undefined') {
        showToast('Browser Anda tidak mendukung Web Storage!', 'error');
        return false;
    }
    return true;
}

function saveData() {
    if (!isStorageAvailable()) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
}


function loadData() {
    if (!isStorageAvailable()) return;
    const serializedData = localStorage.getItem(STORAGE_KEY);
    if (serializedData) {
        books = JSON.parse(serializedData);
    }
}

// Utility: Toast Notification

function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const iconMap = {
        success: '✅',
        error: '❌',
        info: 'ℹ️',
        warning: '⚠️',
    };

    const toast = document.createElement('div');
    toast.classList.add('toast', type);
    toast.innerHTML = `
    <span class="toast-icon">${iconMap[type]}</span>
    <span class="toast-msg">${message}</span>
  `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('fade-out');
        toast.addEventListener('animationend', () => toast.remove());
    }, 3000);
}


// Utility: Modal Edit

function openEditModal(bookId) {
    const book = findBookById(bookId);
    if (!book) return;

    editingBookId = bookId;

    document.getElementById('editTitle').value = book.title;
    document.getElementById('editAuthor').value = book.author;
    document.getElementById('editYear').value = book.year;
    document.getElementById('editIsComplete').checked = book.isComplete;

    document.getElementById('editModal').classList.add('active');
}

function closeEditModal() {
    document.getElementById('editModal').classList.remove('active');
    editingBookId = null;
}

// Core Logic (CRUD)


function createBookObject(title, author, year, isComplete) {
    return {
        id: +new Date(),
        title,
        author,
        year: Number(year),
        isComplete,
    };
}


function findBookById(id) {
    return books.find((book) => book.id == id) || null;
}

function findBookIndexById(id) {
    return books.findIndex((book) => book.id == id);
}

function addBook(title, author, year, isComplete) {
    const newBook = createBookObject(title, author, year, isComplete);
    books.push(newBook);
    saveData();
    document.dispatchEvent(new Event(RENDER_EVENT));
    showToast(`"${title}" berhasil ditambahkan ke rak!`, 'success');
}

function toggleBookComplete(bookId) {
    const book = findBookById(bookId);
    if (!book) return;

    book.isComplete = !book.isComplete;
    saveData();
    document.dispatchEvent(new Event(RENDER_EVENT));

    const dest = book.isComplete ? 'Selesai dibaca' : 'Belum selesai dibaca';
    showToast(`"${book.title}" dipindahkan ke rak ${dest}.`, 'info');
}

function deleteBook(bookId) {
    const book = findBookById(bookId);
    if (!book) return;

    const bookTitle = book.title;
    const index = findBookIndexById(bookId);
    if (index === -1) return;

    books.splice(index, 1);
    saveData();
    document.dispatchEvent(new Event(RENDER_EVENT));
    showToast(`"${bookTitle}" berhasil dihapus.`, 'warning');
}


function saveEditedBook() {
    if (!editingBookId) return;

    const title = document.getElementById('editTitle').value.trim();
    const author = document.getElementById('editAuthor').value.trim();
    const year = document.getElementById('editYear').value.trim();
    const isComplete = document.getElementById('editIsComplete').checked;

    if (!title || !author || !year) {
        showToast('Harap lengkapi semua data buku!', 'error');
        return;
    }

    const index = findBookIndexById(editingBookId);
    if (index === -1) return;

    books[index] = {
        ...books[index],
        title,
        author,
        year: Number(year),
        isComplete,
    };

    saveData();
    closeEditModal();
    document.dispatchEvent(new Event(RENDER_EVENT));
    showToast(`"${title}" berhasil diperbarui!`, 'success');
}

// DOM Rendition

function createBookElement(book) {
    const bookItem = document.createElement('div');
    bookItem.setAttribute('data-bookid', book.id);
    bookItem.setAttribute('data-testid', 'bookItem');


    const infoDiv = document.createElement('div');
    infoDiv.classList.add('book-info');

    const title = document.createElement('h3');
    title.setAttribute('data-testid', 'bookItemTitle');
    title.textContent = book.title;

    const author = document.createElement('p');
    author.setAttribute('data-testid', 'bookItemAuthor');
    author.textContent = `Penulis: ${book.author}`;

    const year = document.createElement('p');
    year.setAttribute('data-testid', 'bookItemYear');
    year.textContent = `Tahun: ${book.year}`;

    infoDiv.appendChild(title);
    infoDiv.appendChild(author);
    infoDiv.appendChild(year);

    const actionDiv = document.createElement('div');
    actionDiv.classList.add('book-actions');

    const toggleBtn = document.createElement('button');
    toggleBtn.setAttribute('data-testid', 'bookItemIsCompleteButton');
    toggleBtn.textContent = book.isComplete ? '↩' : '✓';
    toggleBtn.title = book.isComplete ? 'Belum selesai dibaca' : 'Selesai dibaca';
    toggleBtn.addEventListener('click', () => toggleBookComplete(book.id));

    const deleteBtn = document.createElement('button');
    deleteBtn.setAttribute('data-testid', 'bookItemDeleteButton');
    deleteBtn.textContent = '🗑';
    deleteBtn.title = 'Hapus Buku';
    deleteBtn.addEventListener('click', () => {
        deleteBook(book.id);
    });

    const editBtn = document.createElement('button');
    editBtn.setAttribute('data-testid', 'bookItemEditButton');
    editBtn.textContent = '✎';
    editBtn.title = 'Edit Buku';
    editBtn.addEventListener('click', () => openEditModal(book.id));

    actionDiv.appendChild(toggleBtn);
    actionDiv.appendChild(deleteBtn);
    actionDiv.appendChild(editBtn);

    bookItem.appendChild(infoDiv);
    bookItem.appendChild(actionDiv);

    return bookItem;
}

function createEmptyState(message) {
    const div = document.createElement('div');
    div.classList.add('empty-state');
    div.textContent = message;
    return div;
}


function highlightText(titleEl, title, query) {
    if (!query) {
        titleEl.textContent = title;
        return;
    }
    const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    titleEl.innerHTML = title.replace(regex, '<mark class="highlight">$1</mark>');
}


function renderBooks() {
    const incompleteList = document.getElementById('incompleteBookList');
    const completeList = document.getElementById('completeBookList');

    incompleteList.innerHTML = '';
    completeList.innerHTML = '';

    const query = currentSearchQuery.toLowerCase().trim();

    const filteredBooks = query
        ? books.filter((book) => book.title.toLowerCase().includes(query))
        : books;

    const incompleteBooks = filteredBooks.filter((book) => !book.isComplete);
    const completeBooks = filteredBooks.filter((book) => book.isComplete);

    if (incompleteBooks.length === 0) {
        incompleteList.appendChild(
            createEmptyState(query ? 'Tidak ada hasil pencarian.' : 'Belum ada buku di rak ini.')
        );
    } else {
        incompleteBooks.forEach((book) => {
            const bookEl = createBookElement(book);
            if (query) {
                const titleEl = bookEl.querySelector('[data-testid="bookItemTitle"]');
                highlightText(titleEl, book.title, currentSearchQuery.trim());
            }
            incompleteList.appendChild(bookEl);
        });
    }


    if (completeBooks.length === 0) {
        completeList.appendChild(
            createEmptyState(query ? 'Tidak ada hasil pencarian.' : 'Belum ada buku di rak ini.')
        );
    } else {
        completeBooks.forEach((book) => {
            const bookEl = createBookElement(book);
            if (query) {
                const titleEl = bookEl.querySelector('[data-testid="bookItemTitle"]');
                highlightText(titleEl, book.title, currentSearchQuery.trim());
            }
            completeList.appendChild(bookEl);
        });
    }
}

// Event Listeners


function updateSubmitButtonText() {
    const isComplete = document.getElementById('bookFormIsComplete').checked;
    const submitBtn = document.getElementById('bookFormSubmit');
    const span = submitBtn.querySelector('span');
    span.textContent = isComplete ? 'Selesai dibaca' : 'Belum selesai dibaca';
}

function initEventListeners() {
    // Form: Tambah Buku
    const bookForm = document.getElementById('bookForm');
    bookForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const title = document.getElementById('bookFormTitle').value.trim();
        const author = document.getElementById('bookFormAuthor').value.trim();
        const year = document.getElementById('bookFormYear').value.trim();
        const isComplete = document.getElementById('bookFormIsComplete').checked;

        if (!title || !author || !year) {
            showToast('Harap isi semua kolom!', 'error');
            return;
        }

        addBook(title, author, year, isComplete);
        bookForm.reset();
        updateSubmitButtonText();
    });

    // Checkbox: Update teks tombol submit
    document.getElementById('bookFormIsComplete').addEventListener('change', updateSubmitButtonText);

    // Form: Cari Buku
    const searchForm = document.getElementById('searchBook');
    searchForm.addEventListener('submit', (event) => {
        event.preventDefault();
        currentSearchQuery = document.getElementById('searchBookTitle').value;
        document.dispatchEvent(new Event(RENDER_EVENT));
    });

    // Reset pencarian saat input dikosongkan
    document.getElementById('searchBookTitle').addEventListener('input', (event) => {
        if (event.target.value === '') {
            currentSearchQuery = '';
            document.dispatchEvent(new Event(RENDER_EVENT));
        }
    });

    // Modal Edit: Tombol Simpan
    document.getElementById('editSaveBtn').addEventListener('click', saveEditedBook);

    // Modal Edit: Tombol Batal
    document.getElementById('editCancelBtn').addEventListener('click', closeEditModal);

    // Modal Edit: Klik di luar modal untuk menutup
    document.getElementById('editModal').addEventListener('click', (event) => {
        if (event.target === document.getElementById('editModal')) {
            closeEditModal();
        }
    });

    // Custom Render Event
    document.addEventListener(RENDER_EVENT, renderBooks);
}

// Init Application

function init() {
    loadData();
    initEventListeners();
    document.dispatchEvent(new Event(RENDER_EVENT));
}

init();
