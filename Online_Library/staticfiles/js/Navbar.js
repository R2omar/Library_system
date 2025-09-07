function loadNavbar(navbarFile) {
  fetch(navbarFile)
    .then(response => response.text())
    .then(html => {
     
      document.getElementById("navbar-container").innerHTML = html;
      
      
   const logoutLink = document.getElementById('logOut');
   if (logoutLink) {
    
     logoutLink.addEventListener("click", function (e) {
       e.preventDefault(); 

       const confirmLogout = confirm("Do you want to log out ?");
       if (confirmLogout) {
         window.location.href = "logout.html";
       }
       
     });
   }

      
      const navLinks = document.querySelectorAll("nav ul li a");

      navLinks.forEach(link => {
        link.addEventListener("click", function () {
          navLinks.forEach(l => l.classList.remove("active"));
          this.classList.add("active");
        });
      });

      
      const currentPage = window.location.pathname.split("/").pop();
      navLinks.forEach(link => {
        const linkPage = link.getAttribute("href");
        if (linkPage === currentPage) {
          link.classList.add("active");
        }
      });
    })
    .catch(error => console.error("Error loading navbar:", error));
}

const users = JSON.parse(localStorage.getItem('loggedInUser')) || [];

if (users.length === 0) {
  
  document.addEventListener("DOMContentLoaded", function () {
    loadNavbar("navbar_guest.html");
  });
} else {
  
  if (users.isAdmin === "admin") {
    loadNavbar("navbar_admin.html");
  } else if (users.isAdmin === "user") {
    loadNavbar("navbar_user.html");
  }
}


if (users.length !== 0) {
  const element = document.querySelector('.buttons-Account');
  if (element) {
    element.style.display = 'none';
  }
}

/*
// تحميل قسم "Featured Book Cover"
document.addEventListener('DOMContentLoaded', function () {
  const featuredSection = document.getElementById('Featured Book Cover');
  if (featuredSection) {
    fetch('featured_book_section.html')
      .then(response => {
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        return response.text();
      })
      .then(data => {
        featuredSection.innerHTML = data;
      })
      .catch(error => console.error('Error loading featured section:', error));
  }
});*/