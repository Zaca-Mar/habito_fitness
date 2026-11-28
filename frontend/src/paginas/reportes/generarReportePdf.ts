import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { dinero, fecha, nombreMes } from '../../formato';
import { FilaCuota, MEDIOS, Movimiento, Reporte } from '../../tipos';

interface DatosReportePdf {
  mes: string;
  reporte: Reporte;
  movimientos: Movimiento[];
  cuotas: FilaCuota[];
}

const colorAzul: [number, number, number] = [23, 109, 166];
const colorTexto: [number, number, number] = [23, 42, 61];
const colorBorde: [number, number, number] = [205, 217, 229];

export function generarReportePdf({ mes, reporte, movimientos, cuotas }: DatosReportePdf) {
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const ancho = pdf.internal.pageSize.getWidth();
  const alto = pdf.internal.pageSize.getHeight();
  const margen = 14;
  const generado = new Date().toLocaleString('es-AR');
  const saldo = reporte.ingresos - reporte.egresos;
  const estadoSaldo = saldo > 0 ? 'positivo' : saldo < 0 ? 'negativo' : 'equilibrado';
  const textoSaldo = saldo === 0 ? dinero(0) : `${saldo > 0 ? '+' : '-'} ${dinero(Math.abs(saldo))}`;
  const alumnosPorCuota = new Map<number, string>();

  cuotas.forEach((cuota) => {
    if (cuota.cuotaId !== null) alumnosPorCuota.set(cuota.cuotaId, `${cuota.apellido} ${cuota.nombre}`);
  });

  const encabezado = (titulo: string, mostrarFecha = false) => {
    pdf.setFillColor(12, 22, 36);
    pdf.rect(0, 0, ancho, 27, 'F');
    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(16);
    pdf.text('Habito Fitness', margen, 12);
    pdf.setFontSize(10);
    pdf.text(titulo, margen, 20);
    if (mostrarFecha) {
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(8);
      pdf.text(`Generado: ${generado}`, ancho - margen, 20, { align: 'right' });
    }
  };

  encabezado(`Libro de caja - ${nombreMes(mes)}`, true);

  const resumen = [
    { titulo: 'Ingresos (Haber)', valor: dinero(reporte.ingresos), fondo: [220, 242, 229] as [number, number, number] },
    { titulo: 'Egresos (Debe)', valor: dinero(reporte.egresos), fondo: [249, 229, 226] as [number, number, number] },
    { titulo: `Saldo final ${estadoSaldo}`, valor: textoSaldo, fondo: [231, 240, 249] as [number, number, number] },
  ];
  const espacio = 5;
  const anchoTarjeta = (ancho - margen * 2 - espacio * 2) / 3;
  resumen.forEach((item, indice) => {
    const x = margen + indice * (anchoTarjeta + espacio);
    pdf.setFillColor(...item.fondo);
    pdf.setDrawColor(...colorBorde);
    pdf.roundedRect(x, 32, anchoTarjeta, 19, 2, 2, 'FD');
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(80, 103, 126);
    pdf.text(item.titulo, x + 3, 39);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(12);
    const colorValor: [number, number, number] = indice === 2 && saldo < 0 ? [168, 50, 42] : indice === 2 && saldo > 0 ? [24, 120, 71] : colorTexto;
    pdf.setTextColor(...colorValor);
    pdf.text(item.valor, x + 3, 47);
  });

  const movimientosOrdenados = [...movimientos].sort((a, b) => a.fecha.localeCompare(b.fecha) || a.id - b.id);
  autoTable(pdf, {
    startY: 57,
    head: [['Fecha', 'Tipo', 'Concepto / detalle', 'Medio de pago', 'Pagador / responsable', 'Debe (egresos)', 'Haber (ingresos)']],
    body: movimientosOrdenados.length
      ? movimientosOrdenados.map((movimiento) => {
        const concepto = movimiento.cuotaId && movimiento.descripcion
          ? movimiento.descripcion
          : [movimiento.categoria, movimiento.descripcion].filter(Boolean).join(' - ');
        const pagador = movimiento.cuotaId
          ? alumnosPorCuota.get(movimiento.cuotaId) || movimiento.usuario?.nombre || '—'
          : movimiento.usuario?.nombre || '—';
        return [
          fecha(movimiento.fecha),
          movimiento.tipo === 'ingreso' ? 'Ingreso' : 'Egreso',
          concepto,
          MEDIOS[movimiento.medioPago],
          pagador,
          movimiento.tipo === 'egreso' ? dinero(movimiento.monto) : '—',
          movimiento.tipo === 'ingreso' ? dinero(movimiento.monto) : '—',
        ];
      })
      : [['Sin movimientos registrados', '', '', '', '', '', '']],
    foot: [['TOTALES', '', '', '', '', dinero(reporte.egresos), dinero(reporte.ingresos)]],
    showFoot: 'lastPage',
    theme: 'grid',
    margin: { left: margen, right: margen, top: 32, bottom: 14 },
    styles: { font: 'helvetica', fontSize: 8, cellPadding: 2, textColor: colorTexto, lineColor: colorBorde, lineWidth: 0.1, overflow: 'linebreak' },
    headStyles: { fillColor: colorAzul, textColor: [255, 255, 255], fontStyle: 'bold' },
    footStyles: { fillColor: [231, 240, 249], textColor: colorTexto, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [245, 248, 251] },
    columnStyles: {
      0: { cellWidth: 23 },
      1: { cellWidth: 20 },
      2: { cellWidth: 68 },
      3: { cellWidth: 30 },
      4: { cellWidth: 44 },
      5: { cellWidth: 35, halign: 'right' },
      6: { cellWidth: 35, halign: 'right' },
    },
    rowPageBreak: 'avoid',
    willDrawPage: (data) => {
      if (data.pageNumber > 1) encabezado(`Libro de caja - ${nombreMes(mes)}`);
    },
  });

  // Alumnos activos, más los inactivos que tengan cuota en el período
  const filas = cuotas.filter((cuota) => cuota.activo || cuota.cuotaId);

  pdf.addPage();
  autoTable(pdf, {
    startY: 32,
    head: [['Alumno', 'Teléfono', 'Estado de cuota', 'Monto', 'Fecha de pago']],
    body: filas.length
      ? filas.map((cuota) => [
        `${cuota.apellido}, ${cuota.nombre}`,
        cuota.telefono ?? '—',
        !cuota.cuotaId ? 'Sin generar' : cuota.estado === 'pagada' ? 'Pagada' : 'Pendiente',
        cuota.monto === null ? '—' : dinero(cuota.monto),
        cuota.fechaPago ? fecha(cuota.fechaPago) : '—',
      ])
      : [['Sin alumnos registrados', '', '', '', '']],
    theme: 'grid',
    margin: { left: margen, right: margen, top: 32, bottom: 14 },
    styles: { font: 'helvetica', fontSize: 8, cellPadding: 2, textColor: colorTexto, lineColor: colorBorde, lineWidth: 0.1, overflow: 'linebreak' },
    headStyles: { fillColor: colorAzul, textColor: [255, 255, 255], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [245, 248, 251] },
    rowPageBreak: 'avoid',
    willDrawPage: () => encabezado(`Alumnos y cuotas - ${nombreMes(mes)}`),
  });

  const paginas = pdf.getNumberOfPages();
  for (let pagina = 1; pagina <= paginas; pagina++) {
    pdf.setPage(pagina);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor(100, 112, 124);
    pdf.text(`Página ${pagina} de ${paginas}`, ancho - margen, alto - 7, { align: 'right' });
  }

  pdf.save(`reporte-habito-${mes}.pdf`);
}