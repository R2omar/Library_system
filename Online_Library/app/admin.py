from django.contrib import admin

from .models import Useres, Book, Borrowed_Books, Category




admin.site.register(Useres)
admin.site.register(Book)
admin.site.register(Borrowed_Books)
admin.site.register(Category)

# Register your models here.
