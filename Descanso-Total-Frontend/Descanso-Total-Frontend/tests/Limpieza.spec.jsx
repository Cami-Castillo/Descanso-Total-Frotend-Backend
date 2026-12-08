import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import {describe,it,expect,beforeEach,afterEach,vi} from 'vitest';
import Page10 from '../src/pages/Page10.jsx';
import {api,personal} from '../src/services/api';
vi.mock('../src/services/api',()=>({api:vi.fn(),personal:vi.fn()}));
globalThis.IS_REACT_ACT_ENVIRONMENT=true;
describe('Gestión de limpieza',()=>{
 let root,contenedor,mapa;
 const trabajador={email:'limpieza@example.cl',nombre:'Ana',rol:'LIMPIEZA'};
 const cuarto={codigo:'HAB081',nombre:'Doble 081',estado:'En limpieza',capacidad:2,precio:85000,clave:'doble-81'};
 beforeEach(()=>{vi.resetAllMocks();vi.spyOn(window,'confirm').mockReturnValue(true);mapa={HAB081:{persona:trabajador.email,estado:'En limpieza'}};personal.mockResolvedValue([trabajador]);api.mockImplementation(async(r,m='GET',b)=>{if(r==='/habitaciones/catalogo')return [cuarto];if(r==='/limpieza')return mapa;if(r==='/novedades')return [];if(r==='/limpieza/HAB081'&&m==='PUT'){mapa={HAB081:{persona:b.persona,estado:b.estado}};return mapa;}throw Error('Ruta inesperada');});contenedor=document.createElement('div');document.body.append(contenedor);root=createRoot(contenedor);});
 afterEach(async()=>{await act(async()=>root.unmount());contenedor.remove();vi.restoreAllMocks();});
 async function montar(rol){await act(async()=>root.render(<Page10 user={{rol,email:trabajador.email}}/>));}
 const boton=t=>[...contenedor.querySelectorAll('button')].find(b=>b.textContent.trim()===t);
 it('carga habitaciones, asignaciones y trabajadores para recepción',async()=>{await montar('RECEPCION');expect(personal).toHaveBeenCalledWith('/limpieza');expect(contenedor.textContent).toContain('Doble 081');expect(contenedor.querySelector('#trabajadorLimpieza')).not.toBeNull();});
 it('no permite asignar tareas desde el perfil de limpieza',async()=>{await montar('LIMPIEZA');expect(personal).not.toHaveBeenCalled();expect(contenedor.querySelector('#trabajadorLimpieza')).toBeNull();expect(contenedor.textContent).toContain('Mis tareas de limpieza');});
 it('completa una tarea asignada',async()=>{await montar('LIMPIEZA');expect(boton('Completar')).toBeDefined();await act(async()=>boton('Completar').click());expect(api).toHaveBeenCalledWith('/limpieza/HAB081','PUT',expect.objectContaining({estado:'Completada'}));expect(mapa.HAB081.estado).toBe('Completada');});
 it('permite consultar novedades',async()=>{await montar('ADMIN');await act(async()=>boton('Novedades').click());expect(contenedor.querySelector('#descripcionNovedad')).not.toBeNull();});
});
