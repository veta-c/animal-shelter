const petsData = [
    {
        id: 1,
        name: "Барсик",
        type: "cat",
        age: "2 года",
        gender: "male",
        description: "Ласковый и игривый, приучен к лотку. Любит играть с мячиком и спать на коленях.",
        image: "images/animals/cat1.jpg",
        badge: "Ищет дом"
    },
    {
        id: 2,
        name: "Шарик",
        type: "dog", 
        age: "3 года",
        gender: "male",
        description: "Добрый и преданный, знает основные команды. Отлично ладит с детьми.",
        image: "images/animals/dog1.jpg",
        badge: "Любит детей"
    },
    {
        id: 3,
        name: "Муся",
        type: "cat",
        age: "1 год",
        gender: "female",
        description: "Нежная и спокойная, стерилизована. Идеальна для квартирного содержания.",
        image: "images/animals/cat2.jpg",
        badge: "Стерилизована"
    },
    {
        id: 4,
        name: "Рекс",
        type: "dog",
        age: "4 года",
        gender: "male",
        description: "Опытный сторож, нужен активный хозяин. Преданный и умный пес.",
        image: "images/animals/dog2.jpg",
        badge: "Опытный"
    }
];

document.addEventListener('DOMContentLoaded', function() {
    loadFeaturedPets();
    initApplicationForm();
    initFilterButtons();
    initSmoothScroll();
});

function loadFeaturedPets() {
    const container = document.getElementById('featured-pets');
    if (!container) return;
    
    const featuredPets = petsData.slice(0, 4);
    
    container.innerHTML = featuredPets.map((pet, index) => `
        <div class="col-md-6 col-lg-3 fade-in" style="animation-delay: ${index * 0.1}s">
            <div class="card animal-card">
                <img src="${pet.image}" class="card-img-top" alt="${pet.name}" onerror="this.src='https://via.placeholder.com/300x200/7986cb/ffffff?text=Фото+${pet.name}'">
                <span class="animal-badge">${pet.badge}</span>
                <div class="card-body">
                    <h5 class="card-title">${pet.name}</h5>
                    <p class="card-text mb-1">
                        <strong>${pet.type === 'cat' ? 'Кот' : 'Собака'}</strong>, ${pet.age}
                    </p>
                    <p class="card-text text-muted"><small>${pet.description}</small></p>
                    <a href="application.html?pet=${pet.id}" class="btn btn-primary w-100 mt-2">
                        Забрать домой
                    </a>
                </div>
            </div>
        </div>
    `).join('');
}

function loadAllPets() {
    const container = document.getElementById('all-pets');
    if (!container) return;
    
    container.innerHTML = petsData.map((pet, index) => `
        <div class="col-md-6 col-lg-4 fade-in pet-card" data-type="${pet.type}" style="animation-delay: ${index * 0.1}s">
            <div class="card animal-card h-100">
                <img src="${pet.image}" class="card-img-top" alt="${pet.name}" onerror="this.src='https://via.placeholder.com/300x200/7986cb/ffffff?text=Фото+${pet.name}'">
                <span class="animal-badge">${pet.badge}</span>
                <div class="card-body d-flex flex-column">
                    <h5 class="card-title">${pet.name}</h5>
                    <p class="card-text mb-1">
                        <strong>${pet.type === 'cat' ? 'Кот' : 'Собака'}</strong>, ${pet.age}
                    </p>
                    <p class="card-text text-muted flex-grow-1"><small>${pet.description}</small></p>
                    <a href="application.html?pet=${pet.id}" class="btn btn-primary w-100 mt-auto">
                        Забрать домой
                    </a>
                </div>
            </div>
        </div>
    `).join('');
}

function initFilterButtons() {
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const filter = this.dataset.filter;
            filterPets(filter);
        });
    });

    const allPetsContainer = document.getElementById('all-pets');
    if (allPetsContainer) {
        loadAllPets();
    }
}

function filterPets(filter) {
    const pets = document.querySelectorAll('.pet-card');
    let visibleCount = 0;
    
    pets.forEach(pet => {
        if (filter === 'all' || pet.dataset.type === filter) {
            pet.style.display = 'block';
            visibleCount++;
            pet.style.animation = 'fadeIn 0.5s ease-in';
        } else {
            pet.style.display = 'none';
        }
    });

    const noResults = document.getElementById('no-results');
    if (noResults) {
        noResults.style.display = visibleCount === 0 ? 'block' : 'none';
    }
}

function initApplicationForm() {
    const form = document.getElementById('adoption-form');
    if (!form) return;

    const urlParams = new URLSearchParams(window.location.search);
    const selectedPetId = urlParams.get('pet');

    const petSelect = document.getElementById('pet-select');
    if (petSelect) {
        let optionsHTML = '<option value="">Выберите животное</option>';
        
        petsData.forEach(pet => {
            const selected = selectedPetId == pet.id ? 'selected' : '';
            optionsHTML += `<option value="${pet.id}" ${selected}>${pet.name} (${pet.type === 'cat' ? 'Кот' : 'Собака'})</option>`;
        });
        
        petSelect.innerHTML = optionsHTML;
    }

    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        if (validateForm()) {
            const formData = new FormData(form);
            
            try {
                const response = await fetch('php/process_application.php', {
                    method: 'POST',
                    body: formData
                });
                
                const result = await response.json();
                
                if (result.success) {
                    showSuccessMessage(result.message);
                    form.reset();
                    form.querySelectorAll('.is-valid, .is-invalid').forEach(el => {
                        el.classList.remove('is-valid', 'is-invalid');
                    });
                } else {
                    alert('Ошибка: ' + result.message);
                }
            } catch (error) {
                alert('Ошибка сети: ' + error);
            }
        }
    });

    const phoneInput = document.getElementById('phone');
    const emailInput = document.getElementById('email');
    
    if (phoneInput) {
        phoneInput.addEventListener('input', formatPhone);
    }
    
    if (emailInput) {
        emailInput.addEventListener('blur', validateEmail);
    }
}

function formatPhone(e) {
    let value = e.target.value.replace(/\D/g, '');
    if (value.startsWith('7') || value.startsWith('8')) {
        value = '+7' + value.substring(1);
    } else if (value) {
        value = '+7' + value;
    }
    e.target.value = value;
}

function validateEmail(e) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(e.target.value)) {
        showFieldError(e.target, 'Введите корректный email адрес');
    } else {
        e.target.classList.remove('is-invalid');
        e.target.classList.add('is-valid');
    }
}

function validateForm() {
    const name = document.getElementById('name');
    const phone = document.getElementById('phone');
    const email = document.getElementById('email');
    const pet = document.getElementById('pet-select');
    const agree = document.getElementById('agree');
    
    const phoneRegex = /^\+7\d{10}$/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    let isValid = true;

    if (!name.value.trim()) {
        showFieldError(name, 'Введите ваше имя');
        isValid = false;
    } else {
        name.classList.remove('is-invalid');
        name.classList.add('is-valid');
    }

    if (!phoneRegex.test(phone.value)) {
        showFieldError(phone, 'Введите номер в формате +7XXXXXXXXXX');
        isValid = false;
    } else {
        phone.classList.remove('is-invalid');
        phone.classList.add('is-valid');
    }

    if (!emailRegex.test(email.value)) {
        showFieldError(email, 'Введите корректный email адрес');
        isValid = false;
    } else {
        email.classList.remove('is-invalid');
        email.classList.add('is-valid');
    }

    if (!pet.value) {
        showFieldError(pet, 'Выберите животное');
        isValid = false;
    } else {
        pet.classList.remove('is-invalid');
        pet.classList.add('is-valid');
    }

    if (!agree.checked) {
        showFieldError(agree, 'Необходимо согласие с условиями');
        isValid = false;
    } else {
        agree.classList.remove('is-invalid');
        agree.classList.add('is-valid');
    }
    
    return isValid;
}

function showFieldError(field, message) {
    field.classList.add('is-invalid');
    field.classList.remove('is-valid');
    
    let errorElement = field.nextElementSibling;
    if (!errorElement || !errorElement.classList.contains('invalid-feedback')) {
        errorElement = document.createElement('div');
        errorElement.className = 'invalid-feedback';
        field.parentNode.appendChild(errorElement);
    }
    errorElement.textContent = message;
}

function showSuccessMessage(message) {
    const form = document.getElementById('adoption-form');
    const successHTML = `
        <div class="alert alert-success alert-dismissible fade show mt-4" role="alert">
            <h4 class="alert-heading">${message || 'Заявка отправлена успешно! 🎉'}</h4>
            <p class="mb-0">Мы свяжемся с вами в течение 24 часов для уточнения деталей.</p>
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;
    
    form.insertAdjacentHTML('beforebegin', successHTML);

    setTimeout(() => {
        const alert = document.querySelector('.alert');
        if (alert) {
            alert.remove();
        }
    }, 5000);
}

function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}