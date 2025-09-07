from django.conf import settings
from django.db import models
from django.forms import ModelForm
from django.contrib.auth.models import AbstractUser
from django import forms
from django.utils import timezone

class Useres(models.Model):
    id = models.AutoField(primary_key=True)
    username = models.CharField(max_length=150, unique=True)
    email = models.EmailField(unique=True)
    password = models.CharField(max_length=255)  # Store hashed passwords, not plain text!
    is_admin = models.BooleanField(default=True)
    is_authenticated = models.BooleanField(default=True) # Added based on the diagram
    

    def __str__(self):
        return self.username  # Or use self.email, depending on your preference



class Category(models.Model):
    name = models.CharField(max_length=100)

    def __str__(self):
        return self.name
    
class Book(models.Model):
    bookID = models.AutoField(primary_key=True)
    title = models.CharField(max_length=200)
    author = models.CharField(max_length=100)
    category = models.ForeignKey(Category, on_delete=models.PROTECT)  # Protect to prevent deletion if books exist in that category
    description = models.TextField()
    image = models.ImageField(upload_to='booksCovers/%y/%m/%d', null=True, blank=True)  # Consider using a storage service
    isAvailable = models.BooleanField(default=True)
    def __str__(self):
        return self.title

class Borrowed_Books(models.Model):
    user = models.ForeignKey(Useres, on_delete=models.CASCADE, default=1)  # Default to a user with ID 1 (admin)
    book = models.ForeignKey(Book, on_delete=models.CASCADE, default=1)  # Default to a book with ID 1
    borrow_date = models.DateField(null=True, blank=True)
    returned_date = models.DateField(null=True, blank=True)  # Allow null for not yet returned

    

    def __str__(self):
        return f"{self.user.username} - {self.book.title} - Borrowed on: {self.borrow_date}"
