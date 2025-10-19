const CATEGORIES = [
    "Tüm", "Emlak", "Vasıta", "Alışveriş", "Yedek Parça", "İkinci El",
    "Giyim", "Elektronik", "Hizmetler", "Özel Ders", "Hayvanlar Alemi",
    "İş Makineleri", "Tarım", "Sanat & Antika", "Hobi & Spor"
];

let listingsData = [
    { id: 1, title: "Tavuz Emlaktan Kastamonu Kuzeykent Mahallesinde Lüks Daire", price: "5.800.000 TL", location: "Kastamonu / Kuzeykent mah.", category: "Emlak", photo: 'images/ev.jpeg', description: 'Kastamonu Kuzeykent Mahallesinde 3+1 güney cephe oturuma hazır daire.', isFeatured: true, isDiscounted: false },
    { id: 2, title: "Auto TAVUZ'dan 2023 Hatasız Boyasız MEGANE ICON", price: "1.600.000 TL", location: "İstanbul / Tuzla / İstasyon Mah.", category: "Vasıta", photo: 'images/araba.jpg', description: 'İkinci Sahibinden Hatasız Boyasız Servis Bakımlı,sınıfın en dolu aracıdır,üzerinde 50k tl opsiyonlu atamaca kırmızı renk opsiyonu vardır yeni sahibine hayırlı olsun.', isFeatured: true, isDiscounted: false },
    { id: 3, title: "Profesyonel DSLR Kamera Seti", price: "45.000 TL", location: "İzmir / Bornova", category: "Elektronik", photo: 'images/kamera.jpg', description: 'Sıfır ayarında, sadece birkaç çekimde kullanıldı. Tüm aksesuarları kutusunda.', isFeatured: false, isDiscounted: true },
    { id: 4, title: "Marka Erkek Kot Pantolon", price: "800 TL", location: "Bursa / Nilüfer", category: "Giyim", photo: 'images/pantolon.jpg', description: 'Hiç kullanılmamış, etiketi üzerinde. Beden uymadığı için satıyorum.', isFeatured: true, isDiscounted: true },
    { id: 5, title: "Eski El Yazması Kitap", price: "35.000 TL", location: "Eskişehir / Merkez", category: "Sanat & Antika", photo: 'images/kitap.jpeg', description: 'Osmanlıca el yazması, nadir bir eser. Koleksiyonerler için ideal.', isFeatured: false, isDiscounted: false },
    { id: 6, title: "Auto TAVUZ'dan 2023 Hatasız Boyasız Garaj Arabası Tiguan R-Line", price: "3.300.000 TL", location: "İstanbul / Tuzla / İstasyon Mah.", category: "Vasıta", photo: 'images/tiguan.jpg', description: 'İlk Sahibinden Hatasız Boyasızdır. Henüz Daha 15.000 kilometrededir. Bütün Bakımları Kartal Doğuş Oto da yapılmıştır. Yeni sahibine hayırlı olsun.', isFeatured: false, isDiscounted: false }
];

const container = document.getElementById('listing-container');
const adModal = document.getElementById('adModal');
const authModal = document.getElementById('authModal');
const detailModal = document.getElementById('detailModal');
const splashAdModal = document.getElementById('splashAdModal');
const adForm = document.getElementById('adForm');
const adPhotosInput = document.getElementById('adPhotos');
const photoPreviewContainer = document.getElementById('photoPreviewContainer');
const searchInput = document.getElementById('searchInput');
const suggestionList = document.getElementById('suggestionList');

let nextId = 6;
let uploadedFiles = [];

function openModal(modalId) {
    document.getElementById(modalId).style.display = 'block';
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

function initializeCategories() {
    const categoryList = document.getElementById('categoryList');
    const adCategorySelect = document.getElementById('adCategory');
    
    categoryList.innerHTML = '';
    CATEGORIES.forEach(cat => {
        const li = document.createElement('li');
        li.textContent = cat;
        li.onclick = () => filterByCategory(cat);
        categoryList.appendChild(li);

        if (cat !== "Tüm") {
            const option = document.createElement('option');
            option.value = cat;
            option.textContent = cat;
            adCategorySelect.appendChild(option);
        }
    });
}

function createListingCard(listing, isSlider = false) {
    const card = document.createElement('div');
    card.className = isSlider ? 'slider-card' : 'listing-card';
    card.onclick = () => showDetailModal(listing.id);
    
    card.innerHTML = `
        <div class="${isSlider ? 'slider-image' : 'listing-image'}">
            <img src="${listing.photo}" alt="${listing.title}">
        </div>
        <div class="${isSlider ? 'slider-info' : 'listing-card-body'}">
            <div class="${isSlider ? 'slider-title' : 'listing-title'}">${listing.title}</div>
            <div class="${isSlider ? 'slider-price' : 'listing-price'}">${listing.price}</div>
            ${isSlider ? '' : `<div class="listing-location">${listing.location}</div>`}
        </div>
    `;
    return card;
}

function renderListings(data) {
    container.innerHTML = ''; 
    
    if (data.length === 0) {
        container.innerHTML += '<p style="text-align:center; padding: 50px; width:100%; color:#999;">Aradığınız kriterlere uygun ilan bulunamadı.</p>';
        return;
    }

    data.forEach(listing => {
        container.appendChild(createListingCard(listing));
    });
}

function renderSlider(filter) {
    const slider = document.getElementById('featuredSlider');
    slider.innerHTML = '';
    
    let filteredData = [];
    if (filter === 'new') {
        filteredData = [...listingsData].sort((a, b) => b.id - a.id).slice(0, 8);
    } else if (filter === 'discount') {
        filteredData = listingsData.filter(l => l.isDiscounted);
    } else {
        filteredData = listingsData.filter(l => l.isFeatured);
    }

    if (filteredData.length === 0) {
        const p = document.createElement('p');
        p.textContent = "Bu bölümde gösterilecek ilan bulunmamaktadır.";
        p.style.padding = "10px";
        p.style.whiteSpace = "normal";
        p.style.minWidth = "200px";
        slider.appendChild(p);
        return;
    }

    filteredData.forEach(listing => {
        slider.appendChild(createListingCard(listing, true));
    });
}

function filterAndSearch() {
    const searchTerm = searchInput.value.toLowerCase();
    const listingTitle = document.getElementById('listingTitle');
    
    let filteredData = listingsData;
    
    if (searchTerm) {
        filteredData = filteredData.filter(listing => 
            listing.title.toLowerCase().includes(searchTerm) || 
            listing.location.toLowerCase().includes(searchTerm) ||
            listing.category.toLowerCase().includes(searchTerm) ||
            (listing.description && listing.description.toLowerCase().includes(searchTerm))
        );
        listingTitle.textContent = `Arama Sonuçları: "${searchInput.value}"`;
    } else {
        listingTitle.textContent = 'Tüm İlanlar';
    }

    renderListings(filteredData);
    suggestionList.style.display = 'none';
}

function filterByCategory(category) {
    const listingTitle = document.getElementById('listingTitle');
    
    if (category === 'Tüm') {
        listingTitle.textContent = 'Tüm İlanlar';
        renderListings(listingsData);
        return;
    }

    const filteredData = listingsData.filter(listing => listing.category === category);
    listingTitle.textContent = `Kategori: ${category}`;
    renderListings(filteredData);
}

searchInput.addEventListener('input', () => {
    const term = searchInput.value.toLowerCase();
    suggestionList.innerHTML = '';

    if (term.length < 2) {
        suggestionList.style.display = 'none';
        return;
    }

    const titles = listingsData.map(l => l.title.toLowerCase());
    const locations = listingsData.map(l => l.location.toLowerCase());
    const uniqueSuggestions = new Set();

    titles.forEach(t => {
        if (t.includes(term)) uniqueSuggestions.add(t);
    });
    locations.forEach(l => {
        if (l.includes(term)) uniqueSuggestions.add(l);
    });

    if (uniqueSuggestions.size === 0) {
        suggestionList.style.display = 'none';
        return;
    }

    Array.from(uniqueSuggestions).slice(0, 5).forEach(suggestion => {
        const li = document.createElement('li');
        li.textContent = suggestion.charAt(0).toUpperCase() + suggestion.slice(1);
        li.onclick = () => {
            searchInput.value = li.textContent;
            filterAndSearch();
        };
        suggestionList.appendChild(li);
    });

    suggestionList.style.display = 'block';
});

searchInput.addEventListener('blur', () => {
    setTimeout(() => {
        suggestionList.style.display = 'none';
    }, 150);
});

function showDetailModal(id) {
    const listing = listingsData.find(l => l.id === id);
    const detailContent = document.getElementById('detailContent');

    if (!listing) return;

    detailContent.innerHTML = `
        <h1>${listing.title}</h1>
        <div class="detail-info">
            <div class="detail-price">${listing.price}</div>
            <div class="detail-location">Konum: ${listing.location}</div>
        </div>
        <div class="detail-image">
            <img src="${listing.photo}" alt="${listing.title}">
        </div>
        <h3>Açıklama</h3>
        <p>${listing.description}</p>
        <div style="margin-top: 20px;">
            <p><strong>Kategori:</strong> ${listing.category}</p>
            <p><strong>İlan ID:</strong> ${listing.id}</p>
        </div>
    `;

    openModal('detailModal');
}

adPhotosInput.addEventListener('change', function(e) {
    const newFiles = Array.from(e.target.files);
    
    if (newFiles.length > 5) {
        alert("Tek seferde en fazla 5 fotoğraf yükleyebilirsiniz.");
        adPhotosInput.value = '';
        uploadedFiles = [];
        displayPreviews();
        return;
    }
    
    uploadedFiles = newFiles;
    displayPreviews();
});

function displayPreviews() {
    photoPreviewContainer.innerHTML = ''; 

    uploadedFiles.forEach((file, index) => {
        const reader = new FileReader();
        reader.onload = function(e) {
            const previewItem = document.createElement('div');
            previewItem.className = 'photo-preview-item';
            
            previewItem.innerHTML = `
                <img src="${e.target.result}" alt="Önizleme ${index + 1}">
                <button type="button" class="remove-btn" onclick="removePhoto(${index})">&times;</button>
            `;
            photoPreviewContainer.appendChild(previewItem);
        };
        reader.readAsDataURL(file);
    });
}

function removePhoto(index) {
    uploadedFiles.splice(index, 1); 
    displayPreviews(); 
    
    if (uploadedFiles.length === 0) {
         adPhotosInput.value = '';
    }
}

function validateAdForm() {
    let isValid = true;
    
    const title = document.getElementById('adTitle').value;
    const category = document.getElementById('adCategory').value;

    const categoryError = document.getElementById('categoryError');
    if (category === "") {
        categoryError.textContent = "Lütfen bir kategori seçiniz.";
        isValid = false;
    } else {
        categoryError.textContent = "";
    }

    const titleError = document.getElementById('titleError');
    if (title.length < 15) {
        titleError.textContent = "Başlık en az 15 karakter olmalıdır.";
        isValid = false;
    } else {
        titleError.textContent = "";
    }

    if (uploadedFiles.length === 0) {
        alert("Lütfen en az bir fotoğraf yükleyiniz.");
        isValid = false;
    }

    return isValid;
}

adForm.addEventListener('submit', function(e) {
    e.preventDefault();
    
    if (!validateAdForm()) {
        return; 
    }
    
    const title = document.getElementById('adTitle').value;
    const category = document.getElementById('adCategory').value;
    const price = document.getElementById('adPrice').value;
    const location = document.getElementById('adLocation').value;
    const description = document.getElementById('adDescription').value;
    
    const formattedPrice = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 0 }).format(price) + ' TL';

    const newListing = {
        id: nextId++,
        title: title,
        category: category,
        price: formattedPrice,
        location: location,
        description: description,
        photo: uploadedFiles.length > 0 ? URL.createObjectURL(uploadedFiles[0]) : 'images/placeholder.jpg',
        isFeatured: false,
        isDiscounted: false 
    };

    listingsData.unshift(newListing); 

    alert(`İlanınız yayınlandı! (ID: ${newListing.id})`);

    adForm.reset();
    uploadedFiles = [];
    displayPreviews();
    closeModal('adModal');
    filterAndSearch();
    renderSlider('new'); 
});

document.getElementById('postAdBtn').addEventListener('click', (e) => {
    e.preventDefault();
    adForm.reset();
    uploadedFiles = [];
    displayPreviews();
    openModal('adModal');
});

document.getElementById('loginBtn').addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('loginForm').reset();
    openModal('authModal');
});
        
document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const email = document.getElementById('authEmail').value;
    alert(`Giriş yapılıyor (Simüle). Hoş geldiniz: ${email}`);
    closeModal('authModal');
});

document.addEventListener('DOMContentLoaded', () => {
    initializeCategories();
    renderSlider('new'); 
    filterAndSearch(); 
    openModal('splashAdModal');
});