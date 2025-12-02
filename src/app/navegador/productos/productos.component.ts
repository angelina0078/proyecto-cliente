import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-productos',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './productos.component.html',
  styleUrl: './productos.component.css'
})
export class ProductosComponent implements OnInit {

  productos: any[] = [];
  productosFiltrados: any[] = [];

  searchText: string = '';
  categoriaSeleccionada: string = '';
  ordenSeleccionado: string = '';

  categorias: string[] = [];

  
  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.cargarProductos();
  }

  cargarProductos() {
    this.http.get<any[]>('http://localhost:3000/productos').subscribe({
      next: data => {
        this.productos = data;
        this.productosFiltrados = data;
      },
      error: err => console.error('Error cargando productos:', err)
    });
  }

  filtrar() {
    let filtrados = [...this.productos];

    if (this.searchText.trim()) {
      const texto = this.searchText.toLowerCase();
      filtrados = filtrados.filter(p =>
        p.nombre.toLowerCase().includes(texto) ||
        p.descripcion.toLowerCase().includes(texto)
      );
    }

    if (this.categoriaSeleccionada) {
      filtrados = filtrados.filter(p => p.categoria === this.categoriaSeleccionada);
    }

    if (this.ordenSeleccionado === 'precio-asc') {
      filtrados = filtrados.sort((a, b) => a.precio - b.precio);
    }

    if (this.ordenSeleccionado === 'precio-desc') {
      filtrados = filtrados.sort((a, b) => b.precio - a.precio);
    }

    this.productosFiltrados = filtrados;
  }
}
