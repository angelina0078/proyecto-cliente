import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProductService } from '../../servicios/product.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css'
})
export class AdminComponent implements OnInit {

  productos: any[] = [];

  formulario!: FormGroup;

  editando = false;
  productoActual: any = null;

  imagenPrevia: string | null = null;
  archivoImagen: File | null = null;

  constructor(
    private productService: ProductService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    this.crearFormulario();
    this.cargarProductos();
  }

  crearFormulario() {
    this.formulario = this.fb.group({
      nombre: ['', Validators.required],
      descripcion: ['', Validators.required],
      precio: [0, Validators.required],
      cantidad: [0, Validators.required],
      categoria: ['', Validators.required],
      marca: ['', Validators.required],
      disponibilidad: [true, Validators.required],
      imagen: ['']
    });
  }

  cargarProductos() {
    this.productService.obtenerProductos().subscribe({
      next: (res) => this.productos = res,
      error: (err) => console.error('Error cargando productos', err)
    });
  }

  onFileChange(event: any) {
    const file = event.target.files[0];
    if (!file) return;

    this.archivoImagen = file;

    const reader = new FileReader();
    reader.onload = () => this.imagenPrevia = reader.result as string;
    reader.readAsDataURL(file);
  }

  guardar() {

    const formData = new FormData();
    formData.append("nombre", this.formulario.value.nombre);
    formData.append("descripcion", this.formulario.value.descripcion);
    formData.append("precio", this.formulario.value.precio);
    formData.append("cantidad", this.formulario.value.cantidad);
    formData.append("categoria", this.formulario.value.categoria);
    formData.append("marca", this.formulario.value.marca);
    formData.append("disponibilidad", this.formulario.value.disponibilidad);

    if (this.archivoImagen) {
      formData.append("imagen", this.archivoImagen);
    }

    if (this.editando) {
      this.productService.actualizarProducto(this.productoActual.id, formData).subscribe({
        next: () => {
          alert("Producto actualizado");
          this.reset();
          this.cargarProductos();
        },
        error: (err) => console.error("Error actualizando producto", err)
      });

    } else {

      this.productService.crearProducto(formData).subscribe({
        next: () => {
          alert("Producto creado");
          this.reset();
          this.cargarProductos();
        },
        error: (err) => {
          console.error("Error creando producto", err);
          alert("Error al crear producto");
        }
      });
    }
  }

  editar(p: any) {
    this.editando = true;
    this.productoActual = p;

    this.formulario.patchValue({
      nombre: p.nombre,
      descripcion: p.descripcion,
      precio: p.precio,
      cantidad: p.cantidad,
      categoria: p.categoria,
      marca: p.marca,
      disponibilidad: p.disponibilidad,
    });

    this.imagenPrevia = p.imagen ? `http://localhost/products/${p.imagen}` : null;
  }

  eliminar(id: number) {
    if (!confirm("¿Seguro que deseas eliminar este producto?")) return;

    this.productService.eliminarProducto(id).subscribe({
      next: () => {
        alert("Producto eliminado");
        this.cargarProductos();
      },
      error: () => alert("Error eliminando producto")
    });
  }

  reset() {
    this.formulario.reset();
    this.editando = false;
    this.productoActual = null;
    this.imagenPrevia = null;
    this.archivoImagen = null;
  }
}
