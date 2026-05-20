from products.models import Categoria
import json

with open('categories.json') as archivo:
    categorias = json.load(archivo)

# En caso de tener que vaciar la base de datos primero
#Categoria.objects.all().delete()
for categoria in categorias:
    categoria_obj = Categoria.objects.filter(nombre=categoria['name']).first()
    if not categoria_obj:
        Categoria.objects.create(nombre=categoria['name'], descripcion='')
