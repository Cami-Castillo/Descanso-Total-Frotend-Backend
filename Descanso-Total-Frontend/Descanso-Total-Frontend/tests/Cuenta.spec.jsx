import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import {describe,it,expect,beforeEach,afterEach,vi} from 'vitest';
import Login from '../src/components/Login';
import NavbarAdmin from '../src/components/NavbarAdmin';
import Page13 from '../src/pages/Page13';
import Page14 from '../src/pages/Page14';
import {login,logout,registro,perfil,actualizarPerfil} from '../src/services/api';
vi.mock('../src/services/api',()=>({login:vi.fn(),logout:vi.fn(),registro:vi.fn(),perfil:vi.fn(),actualizarPerfil:vi.fn()}));
globalThis.IS_REACT_ACT_ENVIRONMENT=true;
const u={nombre:'Ana',apellido:'Pérez',email:'ana@example.cl',rut:'12345678-5',telefono:'912345678',rol:'CLIENTE'};
let c,root;
beforeEach(()=>{vi.resetAllMocks();c=document.createElement('div');document.body.appendChild(c);root=createRoot(c);login.mockResolvedValue(u);registro.mockResolvedValue(null);perfil.mockResolvedValue(u);actualizarPerfil.mockImplementation(async d=>({...u,...d}));});
afterEach(async()=>{await act(async()=>root.unmount());c.remove();vi.restoreAllMocks();});
async function render(Page,props={}){await act(async()=>root.render(<Page {...props}/>));}
function el(s){const e=c.querySelector(s);expect(e,s).not.toBeNull();return e;}
async function change(s,v){const e=el(s);await act(async()=>{Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,v);e.dispatchEvent(new Event('input',{bubbles:true}));});}
async function click(s){await act(async()=>el(s).click());}
async function submit(){await act(async()=>el('form').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true})));}
function has(t){expect(c.textContent).toContain(t);}
async function credenciales(){await change('#loginEmail',u.email);await change('#loginPassword','Clave1234');}
async function registroValido(){for(const k of ['nombre','apellido','rut','telefono','email'])await change('#registro-'+k,u[k]);await change('#registroPassword','Clave1234');await change('#registroConfirmacion','Clave1234');}
describe('Inicio de sesión',()=>{
it('envía credenciales y comunica la sesión al padre',async()=>{const callback=vi.fn();await render(Login,{onLogin:callback});await credenciales();await submit();expect(login).toHaveBeenCalledWith(u.email,'Clave1234');expect(callback).toHaveBeenCalledWith(u);});
it('informa credenciales incorrectas',async()=>{login.mockRejectedValue(Error('Credenciales inválidas'));const callback=vi.fn();await render(Login,{onLogin:callback});await credenciales();await submit();has('Credenciales inválidas');expect(callback).not.toHaveBeenCalled();});
it('permite alternar visibilidad de contraseña',async()=>{await render(Login,{onLogin:vi.fn()});await click('[aria-label="Mostrar contraseña"]');expect(el('#loginPassword').type).toBe('text');await click('[aria-label="Ocultar contraseña"]');expect(el('#loginPassword').type).toBe('password');});
});
describe('Registro',()=>{
it('rechaza nombres vacíos',async()=>{await render(Page13);await submit();has('Ingresa tu nombre y apellido');expect(registro).not.toHaveBeenCalled();});
it('registra cliente con datos válidos',async()=>{await render(Page13);await registroValido();await submit();expect(registro).toHaveBeenCalledWith(u.nombre,u.email,'Clave1234',u.apellido,u.rut,u.telefono);has('Cuenta creada correctamente');});
it('rechaza RUT inválido',async()=>{await render(Page13);await registroValido();await change('#registro-rut','12345678-0');await submit();has('Ingresa un RUT válido');expect(registro).not.toHaveBeenCalled();});
it('rechaza confirmación de contraseña distinta',async()=>{await render(Page13);await registroValido();await change('#registroConfirmacion','OtraClave');await submit();has('Las contraseñas no coinciden');expect(registro).not.toHaveBeenCalled();});
it('muestra correo duplicado',async()=>{registro.mockRejectedValue(Error('Correo registrado'));await render(Page13);await registroValido();await submit();has('Correo registrado');});
});
describe('Perfil',()=>{
it('carga datos y guarda nombre modificado',async()=>{const cb=vi.fn();await render(Page14,{onPerfilActualizado:cb});expect(el('#perfil-nombre').value).toBe(u.nombre);await change('#perfil-nombre','Anita');await submit();expect(actualizarPerfil).toHaveBeenCalledWith(expect.objectContaining({nombre:'Anita',rut:u.rut}));has('Perfil actualizado correctamente');expect(cb).toHaveBeenCalled();});
it('rechaza nombre inválido',async()=>{await render(Page14);await change('#perfil-nombre','A');await submit();has('Ingresa un nombre válido');expect(actualizarPerfil).not.toHaveBeenCalled();});
it('exige contraseña actual para cambiarla',async()=>{await render(Page14);await click('#cambiarPassword');await submit();has('Ingresa tu contraseña actual');expect(actualizarPerfil).not.toHaveBeenCalled();});
it('muestra error al cargar perfil',async()=>{perfil.mockRejectedValue(Error('Sin conexión'));await render(Page14);has('Sin conexión');});
it('personal modifica nombre sin datos de cliente',async()=>{perfil.mockResolvedValue({...u,rol:'ADMIN'});await render(Page14);await change('#perfil-nombre','Administración');await submit();expect(actualizarPerfil).toHaveBeenCalledWith({nombre:'Administración',passwordActual:'',passwordNueva:''});});
});
describe('Navegación administrativa',()=>{
it('administrador tiene acceso a reportes y usuarios',async()=>{await render(NavbarAdmin,{user:{...u,rol:'ADMIN'}});expect(el('a[href="/rf10-reportes"]')).toBeTruthy();expect(el('a[href="/admin/usuarios"]')).toBeTruthy();});
it('limpieza no ve enlaces exclusivos del administrador',async()=>{await render(NavbarAdmin,{user:{...u,rol:'LIMPIEZA'}});expect(el('a[href="/rf08-gestionar-limpieza"]')).toBeTruthy();expect(c.querySelector('a[href="/admin/usuarios"]')).toBeNull();await click('.navbar-toggler');expect(el('.navbar-collapse').classList.contains('show')).toBe(true);await click('.dropdown-toggle');expect(el('.dropdown-menu').classList.contains('show')).toBe(true);});
it('cierra sesión desde menú de cuenta',async()=>{await render(NavbarAdmin,{user:{...u,rol:'ADMIN'}});await click('.dropdown-toggle');await click('button.dropdown-item');expect(logout).toHaveBeenCalled();});
});
