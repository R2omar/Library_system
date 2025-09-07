// Updated signUp function using Django API
async function signUp(username, email, password, confirmPassword, isAdmin) {
  clearErrors();

  // Validation remains the same
  if (username.length < 5 || username.length > 15) {
    showError('error-message_username', 'Username must be between 5-15 characters');
    return false;
  }
  // ... other validations ...

  try {
    const response = await fetch('/api/auth/register/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRFToken': getCSRFToken()
      },
      body: JSON.stringify({
        username,
        email,
        password,
        is_admin: isAdmin === "admin"
      })
    });

    if (!response.ok) {
      const error = await response.json();
      alert(error.message || "Registration failed");
      return false;
    }

    const data = await response.json();
    alert("User registered successfully!");
    return true;
  } catch (error) {
    console.error("Registration error:", error);
    return false;
  }
}

// Updated login function
async function login(username, password) {
  try {
    const response = await fetch('/api/auth/login/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRFToken': getCSRFToken()
      },
      body: JSON.stringify({ username, password })
    });

    if (!response.ok) {
      const error = await response.json();
      alert(error.message || "Login failed");
      return false;
    }

    return true;
  } catch (error) {
    console.error("Login error:", error);
    return false;
  }
}

// Updated user check functions
async function getLoggedInUser() {
  try {
    const response = await fetch('/api/auth/user/');
    if (response.ok) {
      return await response.json();
    }
    return null;
  } catch (error) {
    console.error("Error fetching user:", error);
    return null;
  }
}

async function isUserLoggedIn() {
  const user = await getLoggedInUser();
  return user !== null;
}

async function is_Admin() {
  const user = await getLoggedInUser();
  return user && user.is_admin;
}

async function isUser() {
  const user = await getLoggedInUser();
  return user && !user.is_admin;
}
// Add book with Django API
document.addEventListener("DOMContentLoaded", function() {
  const addBookForm = document.getElementById('addBookForm');
  if (addBookForm) {
    addBookForm.addEventListener('submit', async function(e) {
      e.preventDefault();

      const formData = new FormData();
      formData.append('title', document.getElementById('add-title').value);
      formData.append('author', document.getElementById('add-author').value);
      formData.append('category', document.getElementById('add-category').value);
      formData.append('description', document.getElementById('add-description').value);
      formData.append('cover', document.getElementById('imageUpload').files[0]);

      try {
        const response = await fetch('/api/books/', {
          method: 'POST',
          headers: {
            'X-CSRFToken': getCSRFToken()
          },
          body: formData
        });

        if (response.ok) {
          alert('Book added successfully!');
          location.reload();
        } else {
          const error = await response.json();
          alert(error.message || "Failed to add book");
        }
      } catch (error) {
        console.error("Error adding book:", error);
        alert("Error adding book");
      }
    });
  }
});

// Update and delete books
document.addEventListener("DOMContentLoaded", async function() {
  const booksContainer = document.querySelector("#Manage-Books");
  if (!booksContainer) return;

  try {
    const response = await fetch('/api/books/');
    const books = await response.json();

    books.forEach((book) => {
      const bookSection = document.createElement("div");
      bookSection.classList.add("section");
      bookSection.setAttribute("data-book-id", book.id);

      // ... same HTML structure ...

      // Update book
      form.addEventListener("submit", async function(e) {
        e.preventDefault();

        const updatedData = {
          title: bookSection.querySelector(".edit-title").value,
          author: bookSection.querySelector(".edit-author").value,
          category: bookSection.querySelector(".edit-category").value,
          description: bookSection.querySelector(".edit-description").value,
          is_available: bookSection.querySelector(".edit-status").value === "Available"
        };

        try {
          const response = await fetch(`/api/books/${book.id}/`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'X-CSRFToken': getCSRFToken()
            },
            body: JSON.stringify(updatedData)
          });

          if (response.ok) {
            alert("Book updated successfully!");
            location.reload();
          }
        } catch (error) {
          console.error("Error updating book:", error);
        }
      });

      // Delete book
      deleteBtn.addEventListener("click", async () => {
        if (confirm("Are you sure you want to delete this book?")) {
          try {
            const response = await fetch(`/api/books/${book.id}/`, {
              method: 'DELETE',
              headers: {
                'X-CSRFToken': getCSRFToken()
              }
            });

            if (response.ok) {
              bookSection.remove();
              alert("Book deleted.");
            }
          } catch (error) {
            console.error("Error deleting book:", error);
          }
        }
      });
    });
  } catch (error) {
    console.error("Error fetching books:", error);
  }
});
// List books with availability status
document.addEventListener("DOMContentLoaded", async function() {
  const availableContainer = document.querySelector("#available-books .books-container");
  const notAvailableContainer = document.querySelector("#not-available-books .books-container");

  try {
    const response = await fetch('/api/books/');
    const books = await response.json();

    books.forEach((book) => {
      const card = createBookCard(book);
      
      if (book.is_available) {
        availableContainer.appendChild(card);
      } else {
        notAvailableContainer.appendChild(card);
      }
    });
  } catch (error) {
    console.error("Error loading books:", error);
  }
});

// Updated createBookCard function
function createBookCard(book) {
  const card = document.createElement("div");
  card.className = "book-card";

  card.innerHTML = `
    <div class="book-image">
      <img src="${book.cover}" alt="${book.title}">
    </div>
    <div class="book-details">
      <p class="book-title"><strong>${book.title}</strong></p>
      <p class="book-status">${book.is_available ? "Available" : "Not Available"}</p>
      ${book.is_available ? '<button class="borrow-btn">Borrow Book</button>' : ''}
    </div>
  `;

  const borrowBtn = card.querySelector(".borrow-btn");
  if (borrowBtn) {
    borrowBtn.addEventListener("click", async (event) => {
      event.stopPropagation();
      
      try {
        const response = await fetch(`/api/borrow/${book.id}/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': getCSRFToken()
          }
        });

        if (response.ok) {
          alert("Book borrowed successfully!");
          location.reload();
        } else {
          const error = await response.json();
          alert(error.message || "Failed to borrow book");
        }
      } catch (error) {
        console.error("Borrowing error:", error);
      }
    });
  }

  return card;
}
// Handle book details
document.addEventListener("DOMContentLoaded", async function() {
  const container = document.getElementById("book-details-container");
  if (!container) return;

  const urlParams = new URLSearchParams(window.location.search);
  const bookId = urlParams.get('id');

  if (!bookId) {
    container.innerHTML = `...error message...`;
    return;
  }

  try {
    const response = await fetch(`/api/books/${bookId}/`);
    const book = await response.json();

    container.innerHTML = `...book details HTML...`;

    const borrowBtn = document.querySelector(".borrow-btn");
    if (borrowBtn) {
      borrowBtn.addEventListener("click", async (event) => {
        try {
          const response = await fetch(`/api/borrow/${book.id}/`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'X-CSRFToken': getCSRFToken()
            }
          });

          if (response.ok) {
            alert("Book borrowed successfully!");
            location.reload();
          }
        } catch (error) {
          console.error("Borrowing error:", error);
        }
      });
    }
  } catch (error) {
    console.error("Error loading book details:", error);
  }
});
// Updated search function
async function setupBookSearch() {
  const searchForm = document.querySelector('.search-bar');
  if (!searchForm) return;

  searchForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    const query = this.querySelector('input[name="query"]').value.toLowerCase().trim();
    const filterType = this.querySelector('select').value;

    const availableContainer = document.querySelector('#available-books .books-container');
    const notAvailableContainer = document.querySelector('#not-available-books .books-container');

    availableContainer.innerHTML = '';
    notAvailableContainer.innerHTML = '';

    try {
      const response = await fetch('/api/books/');
      const books = await response.json();

      books.forEach(book => {
        let fieldValue = book[filterType]?.toLowerCase() || '';
        const words = fieldValue.split(/\s+/);
        const matches = words.some(word => word.startsWith(query));

        if (matches) {
          const container = book.is_available ? availableContainer : notAvailableContainer;
          container.appendChild(createBookCard(book));
        }
      });
    } catch (error) {
      console.error("Error searching books:", error);
    }
  });
}