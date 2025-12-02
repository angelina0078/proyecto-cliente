
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { CarritoService } from '../../servicios/carrito.service';
import jsPDF from 'jspdf';


@Component({
  selector: 'app-compra',
  imports: [CommonModule, ReactiveFormsModule],
  standalone: true,
  templateUrl: './compras.component.html',
  styleUrl: './compras.component.css'
})
export class ComprasComponent implements OnInit {
  //declaracion de formulario reactivo para la compra
  formularioCompra!: FormGroup;
  //variable para almacenar el total de la compra
  total!: number;
  //costo fijo de envio
  envio = 1500;
  //indicador para saber si la factura ya fue generada
  facturaGenerada = false;
  //objeto que contine la informacion de la factura generada
  factura: any;
  //controla la visibilidad del modal que muestra el PDF
  mostrarModal = false;
  //fuente segura para mostrar el PDF generado en el iframe(URLsanitizada)
  pdfSrc: SafeResourceUrl | undefined;
  constructor(
    private fb: FormBuilder,//FormBuilder para crear un formulario reactivo
    private carritoService: CarritoService,//servicio para manejar el carrito y obtener productos y total
    private santizer: DomSanitizer//para sanitizar la URL del PDF y que angular lo permita mostrar
  ) {


  }


  //metodo que se ejecuta al inicializar el componente
  ngOnInit(): void {
    //formulario con los campos requeridos y validadores
    this.formularioCompra = this.fb.group({
      nombre: ['', Validators.required],
      direccion: ['', Validators.required],
      correo: ['', Validators.required, Validators.email],
      telefono: ['', Validators.required],
      codigoPostral: ['', Validators.required],
      ciudad: ['', Validators.required],
      provincia: ['', Validators.required],
      metododePago: ['', Validators.required],


    });
  }


  //calcular total de la compra sumando subtotal y el costo de envio
  calcularTotal(): number {
    const subtotal = this.carritoService.obtenerTotal();//obtiene subtotal del carrito
    this.total = subtotal + this.envio;
    return this.total;


  }
  //prepara los datos para la factura con cliente, productos, totales y fecha
  emitirFactura(): void {
    const datosCliente = this.formularioCompra.value;//datos ingresados en el formulario
    const productos = this.carritoService.obtenerProductos();//productos del carrito
    const totalFinal = this.calcularTotal();//total calculado con envio
    //construye el objeto factura con toda la informacion necesaria
    this.factura = {
      cliente: datosCliente,
      productos: productos,
      envio:this.envio,
      total:totalFinal,
      fecha: new Date()
    }
    //marca que la factura fue generada
    this.facturaGenerada=true;
  }
  //metodo que se ejecuta al finalizar la compra(click en boton)
  //verifica validez del formulario, genera factura y muestra PDF
  finalizarCompra():void{
    if(this.formularioCompra.valid){
      this.emitirFactura();//crea la factura
      this.generarPDFModal();//genera y muestra el PDF en modal


    }else{
      this.formularioCompra.markAllAsTouched();//marca todos los campos como tocados para mostrar errores
    }
  }
  //genera PDF con jsPDF y crea la URL para mostrar en iframe dentro del modal
  generarPDFModal():void{
    if(!this.factura)return;//si no hay factura, no hace nada
    const doc= new jsPDF();//crea instancia de jsPDF


    //agrega titulo y fecha al PDF
    doc.setFontSize(18);
    doc.text('factura de compra',14,20);


    doc.setFontSize(12);
    doc.text(`Fecha:$(this.factura.fecha.tolocaleString())`,14,30);


    //informacion del cliente
    doc.text('Cliente',14,40);
    const c = this.factura.cliente;
    doc.text(`Nombre: $(c.nombre)`,20,50);
    doc.text(`Direccion: $(c.direccion)`,20,60);
    doc.text(`Correo: $(c.correo)`,20,70);
    doc.text(`Telefono: $(c.telefono)`,20,80);
    doc.text(`Ciudad: $(c.ciudad)`,20,90);
    doc.text(`Provincia: $(c.provincia)`,20,100);
    doc.text(`Codigo postal: $(c.codigoPostal)`,20,110);


    //listado de productos con calidad,precio y subtotal
    let y =120;
    doc.text('Productos',14,y);
    this.factura.productos.forEach((item:any, index:number) => {
      y +=10;
      doc.text(
        `${index+1}.${item.productos.nombre}-cantidad: ${item.cantidad}- precio:$${item.productos.precio.toFixed(2)}- subtotal: $${(item.productos.precio*item.cantidad.toFixed(2))}`,
        20,
        y
      )
     
    });


    //costos finales
    doc.text(`Costo de envio: $${this.factura.envio.toFixed(2)}`,14,y);
    y+=10;
    doc.text(`Total a Pagar. $${this.factura.total.toFixed(2)}`,14,y);


    const pdfBlob= doc.output('blob');
    this.pdfSrc= this.santizer.bypassSecurityTrustResourceUrl(URL.createObjectURL(pdfBlob));


    //abre el modal que contiene el PDF
    this.mostrarModal=true;
  }


  //metodo para cerrar el modal y liberar la URL del PDF para evitar fugas de memoria
  cerrarModal():void{
    this.mostrarModal= false;
    if(this.pdfSrc){
      //se revoca la URL para liberar recursos
      URL.revokeObjectURL((this.pdfSrc as any).changingThisBreaksApplicationSecurity);
      this.pdfSrc=undefined;
    }
  }


  //metodo para imprimir el PDF que esta cargando dentro del inframe en la lista
  imprimirPDF():void{
    //obtiene la referencia al elemento iframe del DOM mediante su ID 'PDFframe'
    //puede devolver null si no encuentra el elemento


    const iframe: HTMLIFrameElement | null = document.getElementById('pdfframe') as HTMLIFrameElement
    //Verifica que el iframe existe y que tenga un objeto contentWindow valido
    if(iframe && iframe.contentWindow){
      //le da foco al contenido del iframe para asegurarse que la ventana correcta este activa para imprimir
      iframe.contentWindow.focus();


      //llama al metodo print() de la ventana del iframe para abrir la ventana de la impresion del navegador
      iframe.contentWindow.print();
    }
  }




}


