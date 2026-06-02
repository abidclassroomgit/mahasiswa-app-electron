const api = window.api;
const form = document.getElementById('form-mahasiswa');
const tbody = document.getElementById('table-body');
const editId = document.getElementById('edit-id');
const inputNim = document.getElementById('nim');
const inputNama = document.getElementById('nama');
const inputJurusan = document.getElementById('jurusan');
const inputAngkatan = document.getElementById('angkatan');
const inputIpk = document.getElementById('ipk');
const clearButton = document.getElementById('btn-clear');
const searchInput = document.getElementById('search');
const searchButton = document.getElementById('btn-search');
const clearSearchButton = document.getElementById('btn-clear-search');
const errorMessage = document.getElementById('error-message');

function escapeHtml(value) {
    return String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}

function showError(message) {
    if (!errorMessage) return;
    errorMessage.textContent = message;
    errorMessage.style.color = '#b91c1c';
    errorMessage.style.marginBottom = '16px';
}

function clearError() {
    if (!errorMessage) return;
    errorMessage.textContent = '';
}

async function loadTable(query = '') {
    clearError();
    let data;
    if (query.trim()) {
        data = await api.search(query.trim());
    } else {
        data = await api.getAll();
    }
    tbody.innerHTML = '';
    for (const mahasiswa of data) {
        const row = document.createElement('tr');
        row.innerHTML = `
<td>${escapeHtml(mahasiswa.nim)}</td>
<td>${escapeHtml(mahasiswa.nama)}</td>
<td>${escapeHtml(mahasiswa.jurusan)}</td>
<td>${mahasiswa.angkatan}</td>
<td>${Number(mahasiswa.ipk).toFixed(2)}</td>
<td>
<button class="btn-edit" type="button">Edit</button>
<button class="btn-delete" type="button">Hapus</button>
</td>
`;
        row.querySelector('.btn-edit').addEventListener('click', () => {
            editRow(mahasiswa.id, mahasiswa.nim, mahasiswa.nama, mahasiswa.jurusan, mahasiswa.angkatan, mahasiswa.ipk);
        });
        row.querySelector('.btn-delete').addEventListener('click', () => {
            deleteRow(mahasiswa.id);
        });
        tbody.appendChild(row);
    }
}

function validatePayload() {
    const nim = inputNim.value.trim();
    const nama = inputNama.value.trim();
    const jurusan = inputJurusan.value.trim();
    const angkatan = Number(inputAngkatan.value);
    const ipk = Number(inputIpk.value);

    if (!nim || !nama || !jurusan) {
        throw new Error('NIM, Nama, dan Jurusan wajib diisi.');
    }
    if (!Number.isInteger(angkatan) || angkatan <= 0) {
        throw new Error('Angkatan harus berupa angka bulat positif.');
    }
    if (Number.isNaN(ipk) || ipk < 0 || ipk > 4) {
        throw new Error('IPK harus antara 0.00 dan 4.00.');
    }
    return {
        nim,
        nama,
        jurusan,
        angkatan,
        ipk,
    };
}

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearError();
    try {
        const payload = validatePayload();
        if (editId.value) {
            await api.update(Number(editId.value), payload);
        } else {
            await api.insert(payload);
        }
        resetForm();
        await loadTable(searchInput.value);
    } catch (error) {
        showError(error?.message || 'Gagal menyimpan data.');
    }
});

function editRow(id, nim, nama, jurusan, angkatan, ipk) {
    editId.value = String(id);
    inputNim.value = nim;
    inputNama.value = nama;
    inputJurusan.value = jurusan;
    inputAngkatan.value = String(angkatan);
    inputIpk.value = String(ipk);
}

async function deleteRow(id) {
    if (!id) return;
    if (confirm('Yakin hapus data ini?')) {
        try {
            await api.delete(id);
            await loadTable(searchInput.value);
        } catch (error) {
            showError(error?.message || 'Gagal menghapus data.');
        }
    }
}

function resetForm() {
    form.reset();
    editId.value = '';
    clearError();
}

searchButton.addEventListener('click', async () => {
    clearError();
    await loadTable(searchInput.value);
});

clearSearchButton.addEventListener('click', async () => {
    searchInput.value = '';
    await loadTable();
});

clearButton.addEventListener('click', resetForm);
loadTable();