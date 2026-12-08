import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import {describe,it,expect,beforeEach,afterEach,vi} from 'vitest';
import Page11 from '../src/pages/Page11.jsx';
import {api,detalle} from '../src/services/api';
vi.mock('../src/services/api',()=>({api:vi.fn(),detalle:vi.fn()}));
globalThis.IS_REACT_ACT_ENVIRONMENT=true;
describe('Check-out y cobros',()=>{
 let root,contenedor,reserva,saldo;
 const boton=t=>[...contenedor.querySelectorAll('button')].find(b=>b.textContent.trim().startsWith(t));
 beforeEach(async()=>{
  vi.resetAllMocks();vi.spyOn(window,'confirm').mockReturnValue(true);
  window.history.replaceState({},'', '/');
  reserva={codigo:'DT-000001',nombre:'Ana',apellido:'Pérez',habitacion:'Doble',entrada:'2020-01-01',salida:'2020-01-02',noches:1,precio:85000,total:97000,estado:'Check-in',servicios:[{nombre:'Desayuno',cantidad:1,subtotal:12000}]};saldo=0;
  detalle.mockImplementation(async()=>({...reserva}));
  api.mockImplementation(async(r,m='GET')=>{if(r==='/reservas/DT-000001/pagos'){if(m==='POST')saldo=0;return {saldo,pagado:97000-saldo};}if(r==='/reservas/DT-000001/estado/check-out'&&m==='PUT'){reserva.estado='Check-out';return {...reserva};}throw Error('Ruta inesperada');});
  contenedor=document.createElement('div');document.body.append(contenedor);root=createRoot(contenedor);await act(async()=>root.render(<Page11/>));
 });
 afterEach(async()=>{await act(async()=>root.unmount());contenedor.remove();vi.restoreAllMocks();window.history.replaceState({},'', '/');});
 async function buscar(codigo='DT-000001'){await act(async()=>{const input=contenedor.querySelector('#codigoCheckout');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,codigo);input.dispatchEvent(new Event('input',{bubbles:true}));});await act(async()=>contenedor.querySelector('form').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true})));}
 it('solicita código de reserva',async()=>{await buscar('');expect(contenedor.textContent).toContain('Ingresa el código de reserva.');expect(detalle).not.toHaveBeenCalled();});
 it('consulta datos y cobros',async()=>{await buscar();expect(detalle).toHaveBeenCalledWith('DT-000001');expect(api).toHaveBeenCalledWith('/reservas/DT-000001/pagos');expect(contenedor.textContent).toContain('Ana Pérez');expect(contenedor.textContent).toContain('$97.000');expect(boton('Registrar check-out').disabled).toBe(false);});
 it('impide salida sin check-in',async()=>{reserva.estado='Confirmada';await buscar();expect(boton('Registrar check-out').disabled).toBe(true);});
 it('impide salida anticipada',async()=>{reserva.salida='2099-01-01';await buscar();expect(boton('Registrar check-out').disabled).toBe(true);});
 it('cobra saldo pendiente y habilita salida',async()=>{saldo=12000;await buscar();expect(boton('Registrar check-out').disabled).toBe(true);await act(async()=>boton('Registrar pago de').click());expect(api).toHaveBeenCalledWith('/reservas/DT-000001/pagos','POST');expect(boton('Registrar check-out').disabled).toBe(false);});
 it('registra la salida',async()=>{await buscar();await act(async()=>boton('Registrar check-out').click());expect(api).toHaveBeenCalledWith('/reservas/DT-000001/estado/check-out','PUT');expect(contenedor.textContent).toContain('Check-out registrado');});
 it('respeta la cancelación del diálogo',async()=>{await buscar();window.confirm.mockReturnValue(false);await act(async()=>boton('Registrar check-out').click());expect(api).not.toHaveBeenCalledWith('/reservas/DT-000001/estado/check-out','PUT');});
 it('muestra errores de consulta',async()=>{detalle.mockRejectedValueOnce(Error('Reserva no encontrada'));await buscar();expect(contenedor.textContent).toContain('Reserva no encontrada');});
});
