import { useContext, useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { DadosContext } from '../../contexts/DadosContext';
import { deleteCourseFoto } from '../../api/courses.services';

// Fotos já salvas do curso, no "Editar" do painel (cursos e infantis), cada
// uma com um "x" pra remover. O primeiro clique pede confirmação na própria
// foto (sem janela do navegador); o segundo apaga. A primeira da lista é a
// que o site mostra, então ela ganha o selo "No site"
export default function FotosDoCurso({ cursoId, fotos, onChange }) {
    const { refreshCourses } = useContext(DadosContext);
    const [confirmando, setConfirmando] = useState(null);
    const [removendo, setRemovendo] = useState(null);
    const [erro, setErro] = useState('');

    if (!cursoId || !fotos?.length) return null;

    async function remover(url) {
        if (confirmando !== url) { setConfirmando(url); setErro(''); return; }
        setRemovendo(url);
        const res = await deleteCourseFoto(cursoId, url);
        setRemovendo(null);
        setConfirmando(null);
        if (!res.ok) { setErro(res.message); return; }
        onChange(fotos.filter(f => f !== url));
        refreshCourses();
    }

    return (
        <div className='mb-6'>
            <p className='text-xs font-semibold text-gray-text uppercase tracking-wider mb-2'>
                {fotos.length > 1 ? `Fotos salvas (${fotos.length})` : 'Foto salva'}
            </p>
            <div className='flex flex-wrap gap-3'>
                {fotos.map((url, i) => (
                    <div key={url} className='relative'>
                        <img src={url} alt='' className={`w-20 h-20 object-cover rounded-lg ${confirmando === url ? 'opacity-40' : ''}`} />
                        {i === 0 && (
                            <span className='absolute bottom-1 left-1 bg-orange-base text-white text-[10px] font-semibold px-1.5 py-0.5 rounded'>No site</span>
                        )}
                        <button
                            type='button'
                            onClick={() => remover(url)}
                            onMouseLeave={() => confirmando === url && !removendo && setConfirmando(null)}
                            disabled={!!removendo}
                            title='Remover foto'
                            className={`absolute -top-2 -right-2 flex items-center justify-center rounded-full shadow cursor-pointer text-white ${
                                confirmando === url ? 'bg-red-base px-2 h-6 text-[11px] font-semibold' : 'bg-gray-text/80 hover:bg-red-base w-6 h-6'
                            }`}
                        >
                            {removendo === url ? <Loader2 size={14} className='animate-spin' />
                                : confirmando === url ? 'Remover?' : <X size={14} />}
                        </button>
                    </div>
                ))}
            </div>
            {fotos.length > 1 && (
                <p className='text-xs text-orange-base mt-2'>
                    O curso deve ter só uma foto. Remova as que sobraram — o site já mostra só a marcada "No site".
                </p>
            )}
            {erro && <p className='text-xs text-red-base mt-2'>{erro}</p>}
        </div>
    );
}
