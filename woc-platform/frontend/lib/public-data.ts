import 'server-only';
import {cache} from 'react';
const base=()=> (process.env.DJANGO_API_URL||process.env.NEXT_PUBLIC_API_URL||'http://127.0.0.1:8317/api').replace(/\/+$/,'');
export const publicData=cache(async(path:string):Promise<any>=>{
 const response=await fetch(base()+path,{cache:'no-store',signal:AbortSignal.timeout(8000),headers:{Accept:'application/json'}});
 if(response.status===404)return null;
 if(!response.ok)throw new Error('Public content is temporarily unavailable.');
 return response.json();
});
export const publicPrograms=cache(async()=> (await publicData('/programs/')).results as import('./data').Program[]);
export async function allPublicItems(path:string){let page=1;const items:any[]=[];for(;page<=100;page++){const data=await publicData(`${path}?page=${page}`);items.push(...data.results);if(!data.next)break}return items}
