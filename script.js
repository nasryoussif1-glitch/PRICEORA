// ADMIN LOGIN
const ADMIN_USER = "admin";
const ADMIN_PASS = "Priceora@123";

// DATABASE
let database = JSON.parse(
    localStorage.getItem("priceora_database") || "[]"
);

let editingId = null;


// SAVE DATABASE
function saveDatabase() {
    localStorage.setItem(
        "priceora_database",
        JSON.stringify(database)
    );

    renderData();
    updateDashboard();
}


// OPEN LOGIN
function openLogin() {
    document.getElementById("loginModal").style.display = "flex";
}

function closeLogin() {
    document.getElementById("loginModal").style.display = "none";
}


// LOGIN
function login() {

    let username = document.getElementById("adminUsername").value;
    let password = document.getElementById("adminPassword").value;

    if(username === ADMIN_USER && password === ADMIN_PASS) {

        closeLogin();

        document.querySelector("header").style.display = "none";
        document.querySelector(".hero").style.display = "none";
        document.querySelector(".data-section").style.display = "none";
        document.querySelector(".about").style.display = "none";
        document.querySelector("footer").style.display = "none";

        document.getElementById("dashboard").style.display = "block";

        showPage("overview");

    } else {

        document.getElementById("loginError").innerText =
        "اسم المستخدم أو كلمة المرور غير صحيحة";

    }

}


// LOGOUT
function logout() {

    document.getElementById("dashboard").style.display = "none";

    document.querySelector("header").style.display = "flex";
    document.querySelector(".hero").style.display = "flex";
    document.querySelector(".data-section").style.display = "block";
    document.querySelector(".about").style.display = "block";
    document.querySelector("footer").style.display = "block";

    document.getElementById("adminUsername").value = "";
    document.getElementById("adminPassword").value = "";

}


// NAVIGATION
function showPage(page) {

    document.querySelectorAll(".admin-page").forEach(p => {
        p.classList.add("hidden");
    });

    document.getElementById(page).classList.remove("hidden");

    updateDashboard();
}


// ADD / EDIT DATA
function saveData() {

    let name = document.getElementById("dataName").value.trim();
    let category = document.getElementById("dataCategory").value.trim();
    let price = document.getElementById("dataPrice").value;
    let tag = document.getElementById("dataTag").value.trim();
    let description = document.getElementById("dataDescription").value.trim();

    if(!name || !category || price === "" || Number(price) < 0 || !description) {
        alert("من فضلك أكمل البيانات بشكل صحيح");
        return;
    }

    let item = {
        id: editingId || Date.now(),
        name,
        category,
        price: Number(price),
        tag,
        description
    };

    if(editingId) {

        let index = database.findIndex(x => x.id === editingId);

        if(index !== -1) {
            database[index] = item;
        }

    } else {

        database.unshift(item);

    }

    saveDatabase();

    resetForm();

    showPage("manage");

    alert("تم حفظ البيانات بنجاح!");

}


// RESET FORM
function resetForm() {

    editingId = null;

    document.getElementById("dataName").value = "";
    document.getElementById("dataCategory").value = "";
    document.getElementById("dataPrice").value = "";
    document.getElementById("dataTag").value = "";
    document.getElementById("dataDescription").value = "";

    document.getElementById("formTitle").innerText =
    "إضافة بيانات جديدة";

}


// EDIT DATA
function editData(id) {

    let item = database.find(x => x.id === id);

    if(!item) return;

    editingId = id;

    document.getElementById("dataName").value = item.name;
    document.getElementById("dataCategory").value = item.category;
    document.getElementById("dataPrice").value = item.price;
    document.getElementById("dataTag").value = item.tag;
    document.getElementById("dataDescription").value = item.description;

    document.getElementById("formTitle").innerText =
    "تعديل البيانات";

    showPage("add");

}


// DELETE DATA
function deleteData(id) {

    if(!confirm("هل أنت متأكد من حذف هذه البيانات؟")) return;

    database = database.filter(x => x.id !== id);

    saveDatabase();

    updateDashboard();

}


// DISPLAY DATA
function renderData() {

    let grid = document.getElementById("dataGrid");

    let search = document.getElementById("searchInput").value.toLowerCase();

    let category = document.getElementById("categoryFilter").value;

    let filtered = database.filter(item => {

        let matchesSearch =
        item.name.toLowerCase().includes(search) ||
        item.category.toLowerCase().includes(search) ||
        item.description.toLowerCase().includes(search);

        let matchesCategory =
        category === "all" || item.category === category;

        return matchesSearch && matchesCategory;

    });

    grid.innerHTML = "";

    filtered.forEach(item => {

        grid.innerHTML += `

        <div class="data-card">

            <span class="category">${escapeHTML(item.category)}</span>

            <h3>${escapeHTML(item.name)}</h3>

            <p>${escapeHTML(item.description)}</p>

            <div class="price">
                ${Number(item.price).toLocaleString("en-US")} EGP
            </div>

            ${item.tag ? `<span class="tag">${escapeHTML(item.tag)}</span>` : ""}

        </div>

        `;

    });

    document.getElementById("emptyMessage").style.display =
    filtered.length === 0 ? "block" : "none";

    updateCategories();

    document.getElementById("heroCount").innerText = database.length;

}


// PREVENT HTML INJECTION
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}


// UPDATE CATEGORIES
function updateCategories() {

    let select = document.getElementById("categoryFilter");

    let current = select.value;

    let categories = [...new Set(database.map(x => x.category))];

    select.innerHTML = '<option value="all">كل التصنيفات</option>';

    categories.forEach(cat => {

        let option = document.createElement("option");

        option.value = cat;
        option.textContent = cat;

        select.appendChild(option);

    });

    if(categories.includes(current)) {
        select.value = current;
    }

}


// DASHBOARD UPDATE
function updateDashboard() {

    document.getElementById("totalData").innerText = database.length;

    let categories = [...new Set(database.map(x => x.category))];

    document.getElementById("totalCategories").innerText =
    categories.length;

    document.getElementById("recentData").innerHTML =
    database.slice(0,5).map(item => `
        <div class="manage-item">
            <span>${escapeHTML(item.name)}</span>
            <span>${Number(item.price).toLocaleString("en-US")} EGP</span>
        </div>
    `).join("") || "<p>لا توجد بيانات حالياً</p>";

    document.getElementById("manageList").innerHTML =
    database.map(item => `

        <div class="manage-item">

            <div>
                <strong>${escapeHTML(item.name)}</strong>
                <p style="color:#999;font-size:12px">
                    ${escapeHTML(item.category)}
                </p>
            </div>

            <div>
                <button class="edit-btn"
                onclick="editData(${item.id})">تعديل</button>

                <button class="delete-btn"
                onclick="deleteData(${item.id})">حذف</button>
            </div>

        </div>

    `).join("") || "<p>لا توجد بيانات لإدارتها</p>";

}


// INITIALIZE
renderData();
updateDashboard();