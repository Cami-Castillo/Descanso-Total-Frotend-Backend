import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import Page0 from '../src/pages/Page0';
import Page1 from '../src/pages/Page1';
import Page2 from '../src/pages/Page2';
import Page3 from '../src/pages/Page3';
import Page5 from '../src/pages/Page5';
import Page6 from '../src/pages/Page6';
import Page7 from '../src/pages/Page7';
import Page9 from '../src/pages/Page9';
import Page15 from '../src/pages/Page15';
import { api, detalle, disponibilidad } from '../src/services/api';
vi.mock('../src/services/api', () => ({api:vi.fn(), detalle:vi.fn(), disponibilidad:vi.fn()}));
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const cliente={rol:'CLIENTE', nombre:'Ana', email:'ana@example.cl'};
function fecha(offset){const d=new Date();d.setDate(d.getDate()+offset);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
const habitacion={codigo:'HAB002',clave:'doble-2',nombre:'Habitación Doble 2',capacidad:2,precio:85000,estado:'Disponible',limpieza:'Completada',persona:''};
const desayuno={codigo:'SE001',nombre:'Desayuno',precio:12000};
let r,p,c,root;
beforeEach(()=>{vi.resetAllMocks();window.history.replaceState({},'','/');c=document.createElement('div');document.body.appendChild(c);root=createRoot(c);r={codigo:'DT-000001',nombre:'Ana',apellido:'Pérez',email:'ana@example.cl',rut:'12345678-5',telefono:'912345678',habitacion:habitacion.nombre,entrada:fecha(0),salida:fecha(2),huespedes:2,precio:85000,noches:2,totalServicios:0,total:170000,estado:'Confirmada',servicios:[]};p={codigoReserva:r.codigo,total:r.total,pagado:0,saldo:r.total,movimientos:[]};detalle.mockImplementation(async()=>({...r}));disponibilidad.mockResolvedValue([habitacion]);vi.spyOn(window,'confirm').mockReturnValue(true);api.mockImplementation(async(path,method='GET',body)=>{if(path==='/habitaciones/catalogo'||path==='/habitaciones')return [habitacion];if(path==='/servicios')return [desayuno];if(path==='/reservas')return [r];if(path.endsWith('/pagos')){if(method==='POST'){p={...p,pagado:r.total,saldo:0,movimientos:[{id:1,tipo:'PAGO',monto:r.total,fecha:new Date().toISOString()}]};return p.movimientos[0];}return p;}if(path.endsWith('/servicios')&&method==='PUT'){r={...r,servicios:body.map(x=>({...x,precio:12000,subtotal:x.cantidad*12000})),totalServicios:body.reduce((s,x)=>s+x.cantidad*12000,0)};r.total=170000+r.totalServicios;return r;}if(path.endsWith('/estado/check-in'))return r={...r,estado:'Check-in'};if(method==='DELETE'){r={...r,estado:'Cancelada'};p={...p,pagado:0,saldo:0,movimientos:[{id:2,tipo:'DEVOLUCION',monto:170000,fecha:new Date().toISOString()}]};return r;}if(method==='PUT')return r={...r,...body};throw Error('Ruta no contemplada: '+path);});});
afterEach(async()=>{await act(async()=>root.unmount());c.remove();vi.restoreAllMocks();window.history.replaceState({},'','/');});
async function render(Page,props={},codigo=false){if(codigo)window.history.replaceState({},'','/?codigo=DT-000001');await act(async()=>root.render(<Page {...props}/>));}
function el(selector){const e=c.querySelector(selector);expect(e,selector).not.toBeNull();return e;}
async function change(selector,value){const e=el(selector);await act(async()=>{const proto=e instanceof HTMLSelectElement?HTMLSelectElement.prototype:e instanceof HTMLTextAreaElement?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(proto,'value').set.call(e,value);e.dispatchEvent(new Event(e instanceof HTMLSelectElement?'change':'input',{bubbles:true}));});}
async function click(selector){await act(async()=>el(selector).click());}
async function button(text){const b=[...c.querySelectorAll('button')].find(x=>x.textContent.includes(text));expect(b,text).toBeDefined();await act(async()=>b.click());}
async function submit(selector='form'){await act(async()=>el(selector).dispatchEvent(new Event('submit',{bubbles:true,cancelable:true})));}
function has(text){expect(c.textContent).toContain(text);}
describe('Portal público',()=>{
it.each([[Page0,'Contáctanos'],[Page1,'Descanso Total'],[Page2,'Sobre nosotros']])('presenta el contenido de %s',async(Page,t)=>{await render(Page);expect(el('h1').textContent).toBe(t);expect(c.querySelector('img')).not.toBeNull();});
it('contacto valida sin afirmar que envía correo',async()=>{await render(Page0);await submit();expect(c.querySelector('[role=status]')).toBeNull();await change('#nombre','Ana Pérez');await change('#email','ana@example.cl');await change('#asunto','reservas');await change('#mensaje','Consulta sobre disponibilidad');await submit();has('Los datos del formulario son');});
it('disponibilidad requiere fechas y huéspedes',async()=>{await render(Page3);await submit();has('Debes ingresar ambas fechas');expect(disponibilidad).not.toHaveBeenCalled();});
it('disponibilidad consulta y muestra habitaciones',async()=>{await render(Page3);await change('#entrada',fecha(2));await change('#salida',fecha(4));await change('#personas','2');await submit();expect(disponibilidad).toHaveBeenCalledWith(fecha(2),fecha(4),2);has('Encontramos 1 habitaciones disponibles');has('Habitación Doble');});
it('disponibilidad muestra ausencia de habitaciones',async()=>{disponibilidad.mockResolvedValue([]);await render(Page3);await change('#entrada',fecha(2));await change('#salida',fecha(4));await change('#personas','2');await submit();has('No existen habitaciones disponibles');});
it('disponibilidad informa fallo de API',async()=>{disponibilidad.mockRejectedValue(Error('Sin conexión'));await render(Page3);await change('#entrada',fecha(2));await change('#salida',fecha(4));await change('#personas','2');await submit();has('Sin conexión');});
});
describe('Consulta y pago',()=>{
it('consulta el código y muestra datos del huésped',async()=>{await render(Page5,{user:cliente},true);expect(detalle).toHaveBeenCalledWith(r.codigo);has(r.codigo);has('Ana');expect(api).toHaveBeenCalledWith('/reservas/'+r.codigo+'/pagos');});
it('registra el pago simulado y actualiza saldo',async()=>{await render(Page5,{user:cliente},true);await button('Pagar');expect(api).toHaveBeenCalledWith('/reservas/'+r.codigo+'/pagos','POST');has('Pago registrado correctamente');});
it('permite modificar una reserva sin pagos',async()=>{await render(Page5,{user:{rol:'RECEPCION'}},true);await button('Modificar reserva');await change('#editarSalida',fecha(3));await submit('form:has(#editarSalida)');expect(api).toHaveBeenCalledWith('/reservas/'+r.codigo,'PUT',expect.objectContaining({salida:fecha(3)}));has('Reserva modificada correctamente');});
it('no permite pagar reserva solicitada',async()=>{r.estado='Solicitada';await render(Page5,{user:cliente},true);expect([...c.querySelectorAll('button')].some(b=>b.textContent.includes('Pagar'))).toBe(false);});
it('consulta inexistente informa error',async()=>{detalle.mockRejectedValue(Error('Reserva no encontrada'));await render(Page5,{},true);has('Reserva no encontrada');});
});
describe('Servicios adicionales',()=>{
it('agrega desayuno y guarda cantidades mediante PUT',async()=>{await render(Page6,{user:cliente},true);await click('[aria-label="Aumentar Desayuno"]');expect(el('[aria-label="Cantidad de Desayuno"]').value).toBe('1');await button('Guardar servicios');expect(api).toHaveBeenCalledWith('/reservas/'+r.codigo+'/servicios','PUT',[{nombre:'Desayuno',cantidad:1}]);has('Servicios actualizados correctamente');});
it('permite disminuir un servicio existente',async()=>{r.servicios=[{nombre:'Desayuno',cantidad:2,precio:12000,subtotal:24000}];await render(Page6,{user:cliente},true);await click('[aria-label="Disminuir Desayuno"]');expect(el('[aria-label="Cantidad de Desayuno"]').value).toBe('1');});
it('rechaza contratar en una reserva solicitada',async()=>{r.estado='Solicitada';await render(Page6,{},true);has('Solo puedes contratar servicios');expect(c.querySelector('[aria-label="Aumentar Desayuno"]')).toBeNull();});
});
describe('Cancelación',()=>{
it('requiere confirmación antes de cancelar y registra devolución',async()=>{p.pagado=r.total;p.saldo=0;await render(Page7,{user:cliente},true);const b=[...c.querySelectorAll('button')].find(b=>b.textContent.includes('Confirmar cancelación'));expect(b.disabled).toBe(true);await click('#confirmarCancelacion');expect(b.disabled).toBe(false);await button('Confirmar cancelación');expect(api).toHaveBeenCalledWith('/reservas/'+r.codigo,'DELETE');has('Cancelación realizada correctamente');});
it('no permite cancelar reserva alojada',async()=>{r.estado='Check-in';await render(Page7,{},true);expect(c.querySelector('#confirmarCancelacion')).toBeNull();});
});
describe('Check-in',()=>{
it('registra ingreso si está pagada y la habitación lista',async()=>{p.pagado=r.total;p.saldo=0;await render(Page9,{},true);await button('Registrar check-in');expect(api).toHaveBeenCalledWith('/reservas/'+r.codigo+'/estado/check-in','PUT');has('Check-in registrado correctamente');});
it('no permite ingreso con saldo pendiente',async()=>{await render(Page9,{},true);const b=[...c.querySelectorAll('button')].find(b=>b.textContent.includes('Registrar check-in'));expect(b?.disabled??true).toBe(true);expect(api.mock.calls.some(x=>x[1]==='PUT')).toBe(false);});
});
describe('Mis reservas',()=>{
it('lista reservas propias y permite filtrar',async()=>{await render(Page15);has(r.codigo);expect(api).toHaveBeenCalledWith('/reservas');await change('#filtroEstado','Cancelada');expect(c.textContent).not.toContain(r.codigo);await change('#filtroEstado','Todas');has(r.codigo);});
it('informa error de consulta',async()=>{api.mockRejectedValue(Error('Sin conexión'));await render(Page15);has('Sin conexión');});
});

