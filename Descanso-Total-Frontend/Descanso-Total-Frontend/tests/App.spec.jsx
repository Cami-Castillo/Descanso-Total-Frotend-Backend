import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import {it,expect,beforeEach,afterEach,vi} from 'vitest';
import App from '../src/App';
import {refresh,login} from '../src/services/api';
vi.mock('../src/services/api',()=>({refresh:vi.fn(),usuario:vi.fn(),login:vi.fn(),logout:vi.fn(),api:vi.fn(async()=>[]),personal:vi.fn(async()=>[]),perfil:vi.fn(),actualizarPerfil:vi.fn(),registro:vi.fn(),detalle:vi.fn(),disponibilidad:vi.fn()}));
globalThis.IS_REACT_ACT_ENVIRONMENT=true;
let root,c;
beforeEach(()=>{refresh.mockReset();login.mockReset();refresh.mockResolvedValue(null);c=document.createElement('div');document.body.appendChild(c);root=createRoot(c);vi.spyOn(window,'scrollTo').mockImplementation(()=>{});});
afterEach(async()=>{await act(async()=>root.unmount());c.remove();window.history.replaceState({},'','/');vi.restoreAllMocks();});
async function render(path){window.history.replaceState({},'',path);await act(async()=>root.render(<App/>));}
it('muestra inicio público sin sesión',async()=>{await render('/');expect(c.querySelector('h1').textContent).toBe('Descanso Total');});
it('solicita login al entrar a una ruta protegida',async()=>{await render('/admin/usuarios');expect(c.querySelector('#loginEmail')).not.toBeNull();});
it('impide a cliente acceder a administración',async()=>{refresh.mockResolvedValue({rol:'CLIENTE',nombre:'Ana'});await render('/admin/usuarios');expect(c.textContent).toContain('No tienes permisos para acceder');});
it('muestra página no encontrada',async()=>{await render('/no-existe');expect(c.textContent).toContain('Página no encontrada');});
it('navega mediante enlaces internos',async()=>{await render('/');await act(async()=>c.querySelector('a[href="/nosotros"]').click());expect(window.location.pathname).toBe('/nosotros');expect(c.querySelector('h1').textContent).toBe('Sobre nosotros');});
it('responde a navegación del historial',async()=>{await render('/');await act(async()=>{window.history.pushState({},'','/contacto');window.dispatchEvent(new PopStateEvent('popstate'));});expect(c.querySelector('h1').textContent).toBe('Contáctanos');});
it('conserva el destino protegido después del login autorizado',async()=>{login.mockResolvedValue({rol:'CLIENTE',nombre:'Ana',email:'ana@example.cl'});await render('/mis-reservas');await act(async()=>{for(const [id,v] of [['loginEmail','ana@example.cl'],['loginPassword','Clave1234']]){const e=c.querySelector('#'+id);Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,v);e.dispatchEvent(new Event('input',{bubbles:true}));}});await act(async()=>c.querySelector('form').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true})));expect(login).toHaveBeenCalledWith('ana@example.cl','Clave1234');expect(window.location.pathname).toBe('/mis-reservas');expect(c.querySelector('h1').textContent).toBe('Mis reservas');});
