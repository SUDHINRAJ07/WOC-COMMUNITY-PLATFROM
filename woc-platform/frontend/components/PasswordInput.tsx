'use client';
import {forwardRef,useState,type InputHTMLAttributes} from 'react';
import {Eye,EyeOff} from 'lucide-react';
export const PasswordInput=forwardRef<HTMLInputElement,InputHTMLAttributes<HTMLInputElement>>(function PasswordInput(props,ref){
 const [visible,setVisible]=useState(false);
 return <div className="password-control"><input {...props} ref={ref} type={visible?'text':'password'}/><button type="button" className="password-toggle" aria-label={visible?'Hide password':'Show password'} aria-pressed={visible} disabled={props.disabled} onClick={()=>setVisible(v=>!v)}>{visible?<EyeOff size={18}/>:<Eye size={18}/>}</button></div>;
});
