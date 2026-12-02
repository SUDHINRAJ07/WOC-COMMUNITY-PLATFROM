export const slugify=(value:string)=>value.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,90)||'details';
export const opportunityPath=(item:{id:string;title:string})=>`/careers/opportunities/${slugify(item.title)}--${item.id}/`;
export const campusEventPath=(item:{id:string;title:string})=>`/events/campus/${slugify(item.title)}--${item.id}/`;
export const publicId=(slug:string)=>{const id=slug.slice(-36);return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)?id:null};
