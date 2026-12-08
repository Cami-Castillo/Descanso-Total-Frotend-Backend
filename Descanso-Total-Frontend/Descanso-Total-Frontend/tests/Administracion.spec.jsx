import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import Page16 from '../src/pages/Page16.jsx';
import Page17 from '../src/pages/Page17.jsx';
import Page18 from '../src/pages/Page18.jsx';
import { api, personal } from '../src/services/api';
vi.mock('../src/services/api', () => ({api:vi.fn(), personal:vi.fn()}));
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const casos = [
 {titulo:'Usuarios', Componente:Page16, llamada:personal, ruta:'', llave:'email', registro:{email:'staff@example.cl',nombre:'Ana Torres',rol:'RECEPCION'}, nuevo:'Nuevo usuario', buscar:'buscarUsuario', campos:{usuarioNombre:'Luis Soto',usuarioEmail:'nuevo@example.cl',usuarioRol:'LIMPIEZA',usuarioPassword:'Prueba1234'}, editar:'usuarioNombre', valor:'Ana Nueva', propiedad:'nombre', mensaje:'Usuario'},
 {titulo:'Habitaciones', Componente:Page17, llamada:api, ruta:'/habitaciones', llave:'codigo', registro:{codigo:'HAB081',clave:'doble-81',nombre:'Doble 081',capacidad:2,precio:85000,estado:'Disponible',limpieza:'Completada',persona:''}, nuevo:'Nueva habitación', buscar:'buscarHabitacion', campos:{habCodigo:'HAB082',habClave:'doble-82',habNombre:'Doble 082',habCapacidad:'2',habPrecio:'90000'}, editar:'habPrecio', valor:'95000', propiedad:'precio', mensaje:'Habitación'},
 {titulo:'Servicios', Componente:Page18, llamada:api, ruta:'/servicios', llave:'codigo', registro:{codigo:'SE005',nombre:'Lavandería',precio:15000}, nuevo:'Nuevo servicio', buscar:'buscarServicio', campos:{servicioCodigo:'SE006',servicioNombre:'Traslado',servicioPrecio:'20000'}, editar:'servicioPrecio', valor:'25000', propiedad:'precio', mensaje:'Servicio'}
];
for (const c of casos) describe('Administración: '+c.titulo,()=>{
 let contenedor, root, datos;
 const boton = texto => {const b=[...contenedor.querySelectorAll('button')].find(x=>x.textContent.trim()===texto);expect(b).toBeDefined();return b;};
 const click=async texto=>{await act(async()=>boton(texto).click());};
 const cambiar=async(id,valor)=>{const el=contenedor.querySelector('#'+id);expect(el).not.toBeNull();await act(async()=>{const proto=el instanceof HTMLSelectElement?HTMLSelectElement.prototype:HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(proto,'value').set.call(el,valor);el.dispatchEvent(new Event(el instanceof HTMLSelectElement?'change':'input',{bubbles:true}));});};
 const enviar=async()=>{const form=contenedor.querySelector('form');expect(form).not.toBeNull();await act(async()=>form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true})));};
 const detalle=c.ruta+'/'+encodeURIComponent(c.registro[c.llave]);
 beforeEach(async()=>{
  vi.resetAllMocks();vi.spyOn(window,'confirm').mockReturnValue(true);datos=[{...c.registro}];
  c.llamada.mockImplementation(async(ruta=c.ruta,metodo='GET',body)=>{
   if(ruta===c.ruta&&metodo==='GET')return datos.map(x=>({...x}));
   if(ruta===detalle&&metodo==='GET')return {...datos[0]};
   if(ruta===c.ruta&&metodo==='POST'){datos.push({...body,estado:'Disponible',limpieza:'Completada'});return body;}
   if(ruta===detalle&&metodo==='PUT'){datos[0]={...datos[0],...body};return datos[0];}
   if(ruta===detalle&&metodo==='DELETE'){datos=[];return null;}
   throw Error('Ruta inesperada: '+ruta);
  });
  contenedor=document.createElement('div');document.body.append(contenedor);root=createRoot(contenedor);await act(async()=>root.render(<c.Componente/>));
 });
 afterEach(async()=>{await act(async()=>root.unmount());contenedor.remove();vi.restoreAllMocks();});
 it('lista los registros y permite buscar',async()=>{expect(contenedor.textContent).toContain(c.registro.nombre);await cambiar(c.buscar,'zz-no-existe');expect(contenedor.querySelector('tbody').textContent).not.toContain(c.registro.nombre);await cambiar(c.buscar,'');expect(contenedor.querySelector('tbody').textContent).toContain(c.registro.nombre);});
 it('rechaza un formulario vacío',async()=>{await click(c.nuevo);await enviar();expect(contenedor.querySelector('[role="alert"]')).not.toBeNull();expect(c.llamada.mock.calls.some(x=>x[1]==='POST')).toBe(false);});
 it('crea un registro con datos válidos',async()=>{await click(c.nuevo);for(const [id,v] of Object.entries(c.campos))await cambiar(id,v);await enviar();expect(c.llamada.mock.calls.some(x=>x[0]===c.ruta&&x[1]==='POST')).toBe(true);expect(datos).toHaveLength(2);expect(contenedor.textContent).toContain(datos[1].nombre);});
 it('consulta el detalle y actualiza el registro',async()=>{await click('Editar');expect(c.llamada).toHaveBeenCalledWith(detalle);await cambiar(c.editar,c.valor);await enviar();expect(c.llamada).toHaveBeenCalledWith(detalle,'PUT',expect.objectContaining({[c.propiedad]:c.propiedad==='precio'?Number(c.valor):c.valor}));expect(contenedor.querySelector('[role="status"]')).not.toBeNull();});
 it('elimina después de confirmar',async()=>{await click('Eliminar');expect(c.llamada).toHaveBeenCalledWith(detalle,'DELETE');expect(contenedor.querySelector('tbody').textContent).not.toContain(c.registro.nombre);});
 it('no elimina si se cancela la confirmación',async()=>{window.confirm.mockReturnValue(false);await click('Eliminar');expect(c.llamada.mock.calls.some(x=>x[1]==='DELETE')).toBe(false);expect(contenedor.textContent).toContain(c.registro.nombre);});
 it('cierra el formulario sin guardar',async()=>{await click(c.nuevo);await click('Cancelar');expect(contenedor.querySelector('#'+Object.keys(c.campos)[0])).toBeNull();});
});
