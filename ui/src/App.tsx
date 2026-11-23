import { useState } from 'react';
import { Splash } from './Splash';

declare global{
    interface Window{
        melApi?: {
            selectFolder: () => Promise<string | null>;
            };
        }
    }

function App(){
    const [folders, setFolders] = useState<string[]>([]);
    const [message, setMessage] = useState<string | null>(null);
    const [showSplash] = useState(true);
    if(showSplash){
        return <Splash />;
        }

    async function handleSelectFolder(){
        setMessage(null);
            if(!window.melApi){
                setMessage('Esta vista debe abrirse desde Electron, no desde un navegador.');
                return;
                }

            const selectedPath = await window.melApi.selectFolder();

            if(!selectedPath){
                return;
                }

            if(folders.includes(selectedPath)) {
                setMessage(`La carpeta ya está en la lista: ${selectedPath}`);
                return;
                }

            setFolders((prev)  => [...prev, selectedPath]);
        }

    return(
        <main style = {{ padding: '24px', fontFamily: 'sans-serif' }}>
        <h1>Mel - Carpetas Raiz</h1>

        <button onClick={handleSelectFolder}>
        seleccionar carpeta
        </button>

        {message && <p>{message}</p>}
        {folders.length === 0 ?(
            <p>Todavia no has seleccionado ningun carpeta.</p>
            ) : (
                <ul>
                {folders.map((folder) => (
                    <li key={folder}>{folder}</li>
                    ))}
                    </ul>
            )}
            </main>
        );
    }

export default App;