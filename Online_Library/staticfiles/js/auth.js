// Load Navbar
function loadNavbar(navbarFile) {
  const container = document.getElementById("navbar-container");
  if (!container) return;

  fetch(navbarFile)
    .then(response => response.text())
    .then(html => {
      container.innerHTML = html;


    })
    .catch(error => console.error("Error loading navbar:", error));
}
// Add event listeners for password toggling
const togglePassword = document.getElementById('togglePassword');
const toggleConfirm = document.getElementById('togglePasswordConfirm');

if (togglePassword) {
  togglePassword.addEventListener('click', () => {
    const passwordField = document.getElementById('password');
    if (passwordField) {
      passwordField.type = passwordField.type === 'password' ? 'text' : 'password';
    }
  });
}

if (toggleConfirm) {
  toggleConfirm.addEventListener('click', () => {
    const confirmPasswordField = document.getElementById('confirm_password');
    if (confirmPasswordField) {
      confirmPasswordField.type = confirmPasswordField.type === 'password' ? 'text' : 'password';
    }
  });
}
// Redirect user based on role
function redirectToDashboard() {
  if (isUser()) {
    loadNavbar("navbar_user.html");
    window.location.href = 'books.html';
  } else if (is_Admin()) {
    loadNavbar("navbar_admin.html");
    window.location.href = 'admin_dashboard.html';
  }
}

// Sign-Up Submit Handler
function onSignupSubmit() {
  const username = document.getElementById("username").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const confirmPassword = document.getElementById("confirm_password").value;
  const isAdmin = document.getElementById("role").value;

  const success = signUp(username, email, password, confirmPassword, isAdmin);
  if (success) redirectToDashboard();
}

// Login Submit Handler
function onloginsubmit() {
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;

  const success = login(username, password);
  if (success) redirectToDashboard();
}

// Sign-Up Function
function signUp(username, email, password, confirmPassword, isAdmin) {
  clearErrors();

  if (username.length < 5 || username.length > 15) {
    showError('error-message_username', 'Username must be between 5 ,15 characters long');
    return false;
  }

  if (!email.endsWith("@gmail.com") || email.length < 15) {
    showError('error-message_email', 'Email must be at least 15 characters long and end with @gmail.com.');
    return false;
  }

  if (password.length < 8) {
    showError('error-message_password', 'Password must be at least 8 characters long');
    return false;
  }

  if (password !== confirmPassword) {
    showError('error-message_password', 'Passwords do not match');
    return false;
  }

  const users = JSON.parse(localStorage.getItem('users')) || [];
  const admins = JSON.parse(localStorage.getItem('admins')) || [];

  const userExists = users.some(user => user.username === username) ||
                     admins.some(admin => admin.username === username);

  if (userExists) {
    alert("Username already exists.");
    return false;
  }

  const encodedPassword = btoa(password); // Simple encoding
  const newUser = {
    username,
    email,
    password: encodedPassword,
    isAdmin,
    ...(isAdmin === "user" ? { borrowedBooks: [] } : {})
  };

  if (isAdmin === "user") {
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
  } else if (isAdmin === "admin") {
    admins.push(newUser);
    localStorage.setItem('admins', JSON.stringify(admins));
  }

  localStorage.setItem('loggedInUser', JSON.stringify(newUser));
  alert("User registered successfully!");
  return true;
}

// Login Function
function login(username, password) {
  const encodedPassword = btoa(password);
  const users = JSON.parse(localStorage.getItem('users')) || [];
  const admins = JSON.parse(localStorage.getItem('admins')) || [];

  const user = users.find(u => u.username === username && u.password === encodedPassword);
  const admin = admins.find(a => a.username === username && a.password === encodedPassword);

  if (user) {
    localStorage.setItem('loggedInUser', JSON.stringify(user));
    return true;
  } else if (admin) {
    localStorage.setItem('loggedInUser', JSON.stringify(admin));
    return true;
  } else {
    alert("Invalid username or password.");
    return false;
  }
}
function showError(id, message) {
  const element = document.getElementById(id);
  if (element) {
    element.textContent = message;
  }
}
function clearErrors() {
  document.querySelectorAll('.error-message').forEach(el => el.textContent = '');
}
// Get the logged-in user
function getLoggedInUser() {
  const user = localStorage.getItem('loggedInUser');
  return user ? JSON.parse(user) : null;
}

// Check login state and role
function isUserLoggedIn() {
  return getLoggedInUser() !== null;
}

function is_Admin() {
  const user = getLoggedInUser();
  return user && user.isAdmin === "admin";
}

function isUser() {
  const user = getLoggedInUser();
  return user && user.isAdmin === "user";
}



/*
=============================
  Add Books In Local Storage
=============================
*/
document.addEventListener("DOMContentLoaded", function () {
  document.getElementById('addBookForm').addEventListener('submit', function(e) {
    e.preventDefault(); // Prevent form submission

    const title = document.getElementById('add-title').value;
    const author = document.getElementById('add-author').value;
    const category = document.getElementById('add-category').value;
    const description = document.getElementById('add-description').value;
    const imageInput = document.getElementById('imageUpload');

    const reader = new FileReader();

    reader.onload = function() {
      const imageDataUrl = reader.result;


      // Create book object
      const book = {
        title,
        author,
        category,
        description,
        cover: imageDataUrl,
        isAvailable : true
      };

      const books = JSON.parse(localStorage.getItem('books')) || [];

      books.push(book);

      localStorage.setItem('books', JSON.stringify(books));

      alert('Book added successfully!');
      location.reload();

      document.getElementById('addBookForm').reset(); 
    };

    // Read image file as Data URL
    if (imageInput.files[0]) {
      reader.readAsDataURL(imageInput.files[0]);
    } else {
      alert("Please upload a book cover.");
    }
  });
});


  /*
===========================================
  Update And Delete Books In Local Storage
===========================================
*/
document.addEventListener("DOMContentLoaded", function () {
    const booksContainer = document.querySelector("#Manage-Books");

    const books = JSON.parse(localStorage.getItem("books")) || [];
    books.forEach((book, index) => {
      const bookSection = document.createElement("div");
      bookSection.classList.add("section");
      bookSection.setAttribute("data-book-index", index);

      bookSection.innerHTML = `
        <h2>Edit Book - ${book.title}</h2>
        <form class="editBookForm">
          <div class="book-image">
            <img src="${book.cover}" alt="${book.title}">
          </div>

          <input type="button" value="Delete" class="deleteBtn" id = "Delete">
          <input type="button" value="Edit" class="editBtn">

          <label class="editable hide">Title:</label>
          <input type="text" class="edit-title editable hide" value="${book.title}" required>

          <label class="editable hide">Author:</label>
          <input type="text" class="edit-author editable hide" value="${book.author}" required>

          <label class="editable hide">Category:</label>
          <input type="text" class="edit-category editable hide" value="${book.category}" required>

          <label class="editable hide">Description:</label>
          <textarea class="edit-description editable hide" required>${book.description}</textarea>

          <label class="editable hide">Status:</label>
          <select class="edit-status editable hide">
            <option value="Available" ${book.isAvailable === true ? "selected" : ""}>Available</option>
            <option value="Not Available" ${book.isAvailable === false ? "selected" : ""}>Not Available</option>
          </select>

          <input type="submit" value="Update Book" class="editable hide">
        </form>
      `;

      booksContainer.appendChild(bookSection);

      const editBtn = bookSection.querySelector(".editBtn");
      const deleteBtn = bookSection.querySelector(".deleteBtn");
      const form = bookSection.querySelector(".editBookForm");
      const editableElements = bookSection.querySelectorAll(".editable");

      // Toggle editable fields
      editBtn.addEventListener("click", () => {
        editableElements.forEach(el => el.classList.toggle("hide"));
      });

      // Update book
      form.addEventListener("submit", function (e) {
        e.preventDefault();

        const updatedTitle = bookSection.querySelector(".edit-title").value;
        const updatedAuthor = bookSection.querySelector(".edit-author").value;
        const updatedCategory = bookSection.querySelector(".edit-category").value;
        const updatedDescription = bookSection.querySelector(".edit-description").value;
        const updatedStatus = bookSection.querySelector(".edit-status").value;

        books[index].title = updatedTitle;
        books[index].author = updatedAuthor;
        books[index].category = updatedCategory;
        books[index].description = updatedDescription;
        books[index].isAvailable = updatedStatus === "Available";

        localStorage.setItem("books", JSON.stringify(books));
        alert("Book updated successfully!");
        location.reload();
      });

      // Delete book
      deleteBtn.addEventListener("click", () => {
        if (confirm("Are you sure you want to delete this book?")) {
          books.splice(index, 1);
          localStorage.setItem("books", JSON.stringify(books));
          bookSection.remove();
          alert("Book deleted.");
          location.reload();
        }
      });
    });

  });

  /*
=====================================================================
    Search Books by Word Prefix in Title/Author/Category
=====================================================================
*/
document.addEventListener("DOMContentLoaded", setupBookSearch);

function setupBookSearch() {
  const searchForm = document.querySelector('.search-bar');
  if (!searchForm) return;
  console.log("Search form found");
  searchForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const query = this.querySelector('input[name="query"]').value.toLowerCase().trim();
    const filterType = this.querySelector('select').value;

    const availableContainer = document.querySelector('#available-books .books-container');
    const notAvailableContainer = document.querySelector('#not-available-books .books-container');

    availableContainer.innerHTML = '';
    notAvailableContainer.innerHTML = '';

    fetch('/api/books/')
      .then(response => response.json())
      .then(books => {
        books.forEach(book => {
          let fieldValue = book[filterType]?.toLowerCase() || '';
          const words = fieldValue.split(/\s+/);
          const matches = words.some(word => word.startsWith(query));

          if (matches) {
            const container = book.isAvailable ? availableContainer : notAvailableContainer;
            container.appendChild(createBookCard(book));
          }
        });
      })
      .catch(error => {
        console.error("Error fetching books:", error);
      });
  });
}

function createBookCard(book) {
  const card = document.createElement("div");
  card.className = "book-card";

  card.innerHTML = `
    <div class="book-image">
      <img src="${book.cover}" alt="${book.title}">
    </div>
    <div class="book-details">
      <p class="book-title"><strong>${book.title}</strong></p>
      <p class="book-status">${book.isAvailable ? "Available" : "Not Available"}</p>
      ${book.isAvailable ? '<button class="borrow-btn">Borrow Book</button>' : ''}
    </div>
  `;

  if (book.isAvailable) {
    const borrowBtn = card.querySelector(".borrow-btn");
    borrowBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      borrowBook(book.id);
    });
  }

  return card;
}

function borrowBook(bookId) {
  fetch('/api/borrow/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRFToken': getCSRFToken()
    },
    body: JSON.stringify({ book_id: bookId })
  })
    .then(response => response.json())
    .then(data => {
      if (data.message) {
        alert(data.message);
        location.reload();
      } else if (data.error) {
        alert(data.error);
      }
    })
    .catch(error => {
      console.error("Borrowing error:", error);
    });
}

// دالة بسيطة لاستخراج CSRF Token من الكوكيز
function getCSRFToken() {
  let csrfToken = null;
  const cookies = document.cookie.split(';');
  for (let cookie of cookies) {
    const [name, value] = cookie.trim().split('=');
    if (name === 'csrftoken') {
      csrfToken = decodeURIComponent(value);
      break;
    }
  }
  return csrfToken;
}


/*
===========================================
  Create Book Card
===========================================
*/
function createBookCard(book) {
  const card = document.createElement("div");
  card.className = "book-card";

  card.onclick = function() {
    localStorage.setItem("selectedBook", JSON.stringify(book));
    window.location.href = "book_details.html";
  };

  card.innerHTML = `
    <div class="book-image">
      <img src="${book.cover}" alt="${book.title}">
    </div>
    <div class="book-details">
      <p class="book-title"><strong>${book.title}</strong></p>
      <p class="book-status">${book.isAvailable === true ? "Available" : "Not Available"}</p>
      ${book.isAvailable === true ? '<button class="borrow-btn">Borrow Book</button>' : ''}
    </div>
  `;

  const borrowBtn = card.querySelector(".borrow-btn");
  if (borrowBtn) {
    borrowBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      event.stopPropagation();

        const loggedInUser = getLoggedInUser();
        if (!loggedInUser || loggedInUser.isAdmin === "admin") {
          alert("You must be logged in as a user to borrow books.");
          return;
        }

        const books = JSON.parse(localStorage.getItem("books")) || [];
        const users = JSON.parse(localStorage.getItem("users")) || [];

        const bookIndex = books.findIndex(b => b.title === book.title);
        if (bookIndex === -1 || books[bookIndex].isAvailable === false) {
          alert("This book is not available.");
          return;
        }

        // Mark the book as not available
        books[bookIndex].isAvailable = false;

        // Update the user's borrowed books
        const userIndex = users.findIndex(u => u.username === loggedInUser.username);
        if (userIndex !== -1) {
          users[userIndex].borrowedBooks = users[userIndex].borrowedBooks || [];
          users[userIndex].borrowedBooks.push({
            title: book.title,
            borrowDate: new Date().toISOString(),
            dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString() // 14 days later
          });

          // Save changes to localStorage
          localStorage.setItem("books", JSON.stringify(books));
          localStorage.setItem("users", JSON.stringify(users));
          localStorage.setItem("loggedInUser", JSON.stringify(users[userIndex]));

          alert("You have borrowed this book.");
          location.reload();
        } else {
          alert("User not found.");
        }
    });
  }

  return card;
}

// Initialize search when DOM is loaded
document.addEventListener("DOMContentLoaded", function() {
  setupBookSearch();
});

/*
=====================================================================
    list the Available and not Available Books From Local Storage
=====================================================================
*/

document.addEventListener("DOMContentLoaded", function () {
  const availableContainer = document.querySelector("#available-books .books-container");
  const notAvailableContainer = document.querySelector("#not-available-books .books-container");

  const books = JSON.parse(localStorage.getItem("books")) || [];

  books.forEach((book, index) => {
    const card = document.createElement("div");
    card.className = "book-card";

    card.onclick = function() {
      localStorage.setItem("selectedBook", JSON.stringify(book));
      window.location.href = "book_details.html";
    };

    card.innerHTML = `
      <div class="book-image">
        <img src="${book.cover}" alt="${book.title}">
      </div>
      <div class="book-details">
        <p class="book-title"><strong>${book.title}</strong></p>
        <p class="book-status">${book.isAvailable === true ? "Available" : "Not Available"}</p>
        ${book.isAvailable === true ? '<button class="borrow-btn">Borrow Book</button>' : ''}
      </div>
    `;

    if (book.isAvailable === true) {
      availableContainer.appendChild(card);
    } else {
      notAvailableContainer.appendChild(card);
    }
    const borrowBtn = card.querySelector(".borrow-btn");
    if (borrowBtn) {
      borrowBtn.addEventListener("click", (event) => {
        event.stopPropagation();

        const loggedInUser = getLoggedInUser();
        if (!loggedInUser || loggedInUser.isAdmin === "admin") {
          alert("You must be logged in as a user to borrow books.");
          return;
        }

        const books = JSON.parse(localStorage.getItem("books")) || [];
        const users = JSON.parse(localStorage.getItem("users")) || [];

        const bookIndex = books.findIndex(b => b.title === book.title);
        if (bookIndex === -1 || books[bookIndex].isAvailable === false) {
          alert("This book is not available.");
          return;
        }

        // Mark the book as not available
        books[bookIndex].isAvailable = false;

        // Update the user's borrowed books
        const userIndex = users.findIndex(u => u.username === loggedInUser.username);
        if (userIndex !== -1) {
          users[userIndex].borrowedBooks = users[userIndex].borrowedBooks || [];
          users[userIndex].borrowedBooks.push({
            title: book.title,
            borrowDate: new Date().toISOString(),
            dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString() // 14 days later
          });

          // Save changes to localStorage
          localStorage.setItem("books", JSON.stringify(books));
          localStorage.setItem("users", JSON.stringify(users));
          localStorage.setItem("loggedInUser", JSON.stringify(users[userIndex]));

          alert("You have borrowed this book.");
          location.reload();
        } else {
          alert("User not found.");
        }
      });

    }
  });
});


/*
=========================
    Make Scroll Button
=========================
*/

let btn = document.getElementById("scroll_btn");
window.onscroll = function(){
  if(scrollY >= 200){
    btn.style.display = 'block';
  }
  else{
    btn.style.display = 'none';
  }
}

btn.onclick = function(){
  scroll({
    left: 0,
    top: 0,
    behavior:"smooth"
  })
}

/*
===========================
  Borrow Button visibilty
===========================
*/

document.addEventListener("DOMContentLoaded", function() {

  if (document.querySelector(".books-container")) {
    Borrow_button_visibility();
  }
});

function Borrow_button_visibility() {

  const borrowButtons = document.querySelectorAll(".borrow-btn");

  const isAdminUser = is_Admin();

  if (isAdminUser) {

    borrowButtons.forEach(button => {
      button.style.display = "none";
    });
  }
  else {

    if (isUserLoggedIn()) {

      borrowButtons.forEach(button => {
        const bookCard = button.closest(".book-card");
        if (bookCard) {
          const statusElement = bookCard.querySelector(".book-status");

          if (statusElement && statusElement.textContent.includes("Available")) {
            button.style.display = "inline-block";

          }
          else {
            button.style.display = "none";
          }
        }
      });
    }
    else {
      borrowButtons.forEach(button => {
        button.style.display = "none";
      });
    }
  }
}
// auth.js - Add to existing file

/* =============================
BORROWING LOGIC IMPLEMENTATION
============================= */
function handleBorrowButton(bookId) {
  const books = JSON.parse(localStorage.getItem('books')) || [];
  const users = JSON.parse(localStorage.getItem('users')) || [];
  const currentUser = getLoggedInUser();

  if (!currentUser || currentUser.isAdmin === 'admin') {
    alert('Please login as a regular user to borrow books');
    return;
  }

  const targetBook = books.find(book => book.title === bookId);

  // Update book status
  targetBook.isAvailable = false;

  // Update user's borrowed books
  const userIndex = users.findIndex(u => u.username === currentUser.username);
  users[userIndex].borrowedBooks = users[userIndex].borrowedBooks || [];
  users[userIndex].borrowedBooks.push({
    title: targetBook.title,
    borrowDate: new Date().toISOString(),
    dueDate: new Date(Date.now() + 12096e5).toISOString() // 14 days
  });

  // Commit changes
  localStorage.setItem('books', JSON.stringify(books));
  localStorage.setItem('users', JSON.stringify(users));
  localStorage.setItem('loggedInUser', JSON.stringify(users[userIndex]));

  refreshBookDisplay();
}

/* =============================
UI UPDATE FUNCTIONS
============================= */
function refreshBookDisplay() {
  const books = JSON.parse(localStorage.getItem('books')) || [];
  const currentUser = getLoggedInUser();

  document.querySelectorAll('.book-item').forEach(bookElement => {
    const title = bookElement.dataset.title;
    const book = books.find(b => b.title === title);
    const borrowBtn = bookElement.querySelector('.borrow-btn');

    if (book && borrowBtn) {
      borrowBtn.disabled = !book.isAvailable || !currentUser || currentUser.isAdmin === 'admin';
      borrowBtn.textContent = book.isAvailable ? 'Borrow' : 'Borrowed';
    }
  });
}

/* =============================
INITIALIZATION
============================= */
document.addEventListener('DOMContentLoaded', () => {
  // Add click handlers to all borrow buttons
  document.querySelectorAll('.borrow-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      handleBorrowButton(btn.dataset.bookId);
    });
  });

  // Initial UI state
  refreshBookDisplay();
});


/*
===================================
      Handle Book Dteails Here
===================================
*/

const container = document.getElementById("book-details-container");
const book = JSON.parse(localStorage.getItem("selectedBook"));

if (!book) {
  container.innerHTML = `
    <h2>No book selected.</h2>
    <p>Please go back and select a book to view its details.</p>
    <a href="index.html">Back to Book List</a>
  `;
} else {
  container.innerHTML = `
    <header class="header">
      <h1>{{ book.title }}</h1>
    </header>
     
       <p>Author: {{ book.author }}</p>
       <p>Category: {{ book.category.name }}</p>
       <p>Description: {{ book.description }}</p>
       {% if book.image %}
           <img src="{{ book.image.url }}" alt="Book Cover" width="200">
       {% endif %}
       {% if book.isAvailable %}
           <a href="{% url 'borrow_book' book.bookID %}">Borrow</a>
       {% else %}
           <p style="color:red;">This book is currently unavailable.</p>
       {% endif %}
       <a href="{% url 'book_list' %}">Back to List</a>
    <p><strong>Status:</strong> {{ book.isAvailable ? "Available" : "Not Available" }}</p>
    {% if book.isAvailable === true && isUser() %}
      <button class="borrow-btn" style="display: block; margin: 0 auto;">Borrow Book</button>
    {% endif %}
  `;
}



/*===============================================
    Handle Borrow Button in Book Details Page 
  ===============================================
*/
const borrowBtn = document.querySelector(".borrow-btn");
    if (borrowBtn) {
      borrowBtn.addEventListener("click", (event) => {
        event.stopPropagation();

        const loggedInUser = getLoggedInUser();
        if (!loggedInUser || loggedInUser.isAdmin === "admin") {
          alert("You must be logged in as a user to borrow books.");
          return;
        }

        const books = JSON.parse(localStorage.getItem("books")) || [];
        const users = JSON.parse(localStorage.getItem("users")) || [];

        const bookIndex = books.findIndex(b => b.title === book.title);
        if (bookIndex === -1 || books[bookIndex].isAvailable === false) {
          alert("You Borrowed This Book Before.");
          return;
        }

        // Mark the book as not available
        books[bookIndex].isAvailable = false;

        // Update the user's borrowed books
        const userIndex = users.findIndex(u => u.username === loggedInUser.username);
        if (userIndex !== -1) {
          users[userIndex].borrowedBooks = users[userIndex].borrowedBooks || [];
          users[userIndex].borrowedBooks.push({
            title: book.title,
            borrowDate: new Date().toISOString(),
            dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString() // 14 days later
          });

          // Save changes to localStorage
          localStorage.setItem("books", JSON.stringify(books));
          localStorage.setItem("users", JSON.stringify(users));
          localStorage.setItem("loggedInUser", JSON.stringify(users[userIndex]));

          alert("You have borrowed this book.");
          location.reload();
        } else {
          alert("User not found.");
        }
      });

    }
