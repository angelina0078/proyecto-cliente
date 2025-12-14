import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import jsPDF from 'jspdf';
import { CarritoService } from '../../servicios/carrito.service';

@Component({
  selector: 'app-ticket',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ticket.component.html',
  styleUrls: ['./ticket.component.css']
})
export class TicketComponent implements OnInit {

  idCompra: string | null = null;
  fecha: string = new Date().toLocaleString();
  cliente: any = {};
  carrito: any[] = [];
  total: number = 0;

  pdfUrl!: SafeResourceUrl;
  ticketGenerado: boolean = false;

  constructor(
    private route: ActivatedRoute,
    private sanitizer: DomSanitizer,
    private carritoService: CarritoService
  ) {}

  ngOnInit(): void {
    this.idCompra = this.route.snapshot.paramMap.get('id_compra');

    const pago = localStorage.getItem('pago');
    if (pago) this.cliente = JSON.parse(pago);

    const carrito = localStorage.getItem('carrito');
    if (carrito) this.carrito = JSON.parse(carrito);

    this.calcularTotal();
    this.generarPDF();

    // Vaciar carrito después de generar el ticket
    this.carritoService.vaciarCarrito();
    localStorage.removeItem('carrito');
  }

  calcularTotal() {
    this.total = this.carrito.reduce((sum, item) => sum + item.precio * item.cantidad, 0) + 1500;
  }

  generarPDF() {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Factura de compra", 10, 20);
    doc.setFontSize(12);
    doc.text(`ID Compra: ${this.idCompra}`, 10, 30);
    doc.text(`Fecha: ${this.fecha}`, 10, 40);
    doc.text(`Cliente: ${this.cliente.nombre || ''}`, 10, 50);
    doc.text(`Email: ${this.cliente.email || ''}`, 10, 60);
    doc.text(`Dirección: ${this.cliente.direccion || ''}`, 10, 70);
    doc.text(`Teléfono: ${this.cliente.telefono || ''}`, 10, 80);

    let y = 90;
    doc.text("Productos:", 10, y);
    y += 10;
    this.carrito.forEach(item => {
      doc.text(`${item.nombre} - Cantidad: ${item.cantidad} - Precio: $${item.precio} - Subtotal: $${item.cantidad * item.precio}`, 10, y);
      y += 10;
    });
    y += 10;
    doc.text(`Costo de envío: $1500`, 10, y);
    y += 10;
    doc.text(`Total a pagar: $${this.total}`, 10, y);

    const pdfBlob = doc.output('blob');
    const blobUrl = URL.createObjectURL(pdfBlob);
    this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(blobUrl);
    this.ticketGenerado = true;
  }

  descargarPDF() {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Factura de compra", 10, 20);
    doc.setFontSize(12);
    doc.text(`ID Compra: ${this.idCompra}`, 10, 30);
    doc.text(`Fecha: ${this.fecha}`, 10, 40);
    doc.text(`Cliente: ${this.cliente.nombre || ''}`, 10, 50);
    doc.text(`Email: ${this.cliente.email || ''}`, 10, 60);
    doc.text(`Dirección: ${this.cliente.direccion || ''}`, 10, 70);
    doc.text(`Teléfono: ${this.cliente.telefono || ''}`, 10, 80);

    let y = 90;
    doc.text("Productos:", 10, y);
    y += 10;
    this.carrito.forEach(item => {
      doc.text(`${item.nombre} - Cantidad: ${item.cantidad} - Precio: $${item.precio} - Subtotal: $${item.cantidad * item.precio}`, 10, y);
      y += 10;
    });
    y += 10;
    doc.text(`Costo de envío: $1500`, 10, y);
    y += 10;
    doc.text(`Total a pagar: $${this.total}`, 10, y);

    doc.save(`ticket_${this.idCompra}.pdf`);
  }
}
