import {defineConfig,loadEnv} from 'vite'
import {settings} from './supabase-public.js'
export default defineConfig(({mode})=>{
 const {url,key}=settings({...loadEnv(mode,process.cwd(),['VITE_', 'NEXT_PUBLIC_SUPABASE_']),...process.env})
 return {define:{'import.meta.env.VITE_SUPABASE_URL':JSON.stringify(url),'import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY':JSON.stringify(key)}}
})
