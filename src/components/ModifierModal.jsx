import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const ModalStyles = () => (
    <style>{`
    .modal-overlay { position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:1000;}
    .modal-content { background:white; padding:20px; border-radius:12px; width:90%; max-width:500px; position:relative;}
    .modal-close-btn { position:absolute; top:10px; right:10px; cursor:pointer;}
    .modifier-item { display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;}
    .modifier-item input { width:100px; margin-right:8px; }
  `}</style>
);

function ModifierModal({ product, onClose }) {
    const [modifiers, setModifiers] = useState([]);
    const [name, setName] = useState("");
    const [price, setPrice] = useState("");
    const [editingId, setEditingId] = useState(null); // untuk edit

    const token = localStorage.getItem("token");

    // Fetch modifier
    const fetchModifiers = async () => {
        if (!product) return;
        try {
            const res = await axios.get(
                `http://localhost:8000/api/admin/products/${product.id}/modifiers`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setModifiers(res.data.data || []);
        } catch (err) {
            console.error(err);
            toast.error("Gagal memuat modifiers");
        }
    };

    useEffect(() => { fetchModifiers(); }, [product]);

    // Tambah atau update modifier
    const handleSave = async () => {
        if (!name || !price) { toast.error("Nama dan harga wajib diisi"); return; }

        try {
            if (editingId) {
                // Edit modifier
                await axios.put(
                    `http://localhost:8000/api/admin/modifiers/${editingId}`,
                    { name, price },
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                toast.success("Modifier berhasil diperbarui");
                setEditingId(null);
            } else {
                // Tambah modifier baru
                await axios.post(
                    `http://localhost:8000/api/admin/products/${product.id}/modifiers`,
                    { name, price },
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                toast.success("Modifier berhasil ditambahkan");
            }
            setName(""); setPrice("");
            fetchModifiers();
        } catch (err) {
            console.error(err);
            toast.error("Gagal menyimpan modifier");
        }
    };

    // Hapus modifier
    const handleDeleteModifier = async (id) => {
        try {
            await axios.delete(
                `http://localhost:8000/api/admin/modifiers/${id}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            toast.success("Modifier dihapus");
            setModifiers(modifiers.filter(m => m.id !== id));
        } catch (err) {
            console.error(err);
            toast.error("Gagal menghapus modifier");
        }
    };

    // Mulai edit
    const handleEdit = (mod) => {
        setEditingId(mod.id);
        setName(mod.name);
        setPrice(mod.price);
    };

    return (
        <>
            <ModalStyles />
            <div className="modal-overlay" onClick={onClose}>
                <div className="modal-content" onClick={e => e.stopPropagation()}>
                    <button className="modal-close-btn" onClick={onClose}>×</button>
                    <h2>{product?.name}</h2>

                    {/* Input tambah/edit modifier */}
                    <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                        <input placeholder="Nama" value={name} onChange={e => setName(e.target.value)} />
                        <input placeholder="Harga" type="number" value={price} onChange={e => setPrice(e.target.value)} />
                        <button onClick={handleSave}>{editingId ? "Simpan" : "Tambah"}</button>
                        {editingId && <button onClick={() => { setEditingId(null); setName(""); setPrice(""); }}>Batal</button>}
                    </div>

                    {/* List Modifier */}
                    {modifiers.map(m => (
                        <div key={m.id} className="modifier-item">
                            <span>{m.name} (+Rp {m.price})</span>
                            <div>
                                <button className="text-blue-600 mr-2" onClick={() => handleEdit(m)}>Edit</button>
                                <button className="text-red-600" onClick={() => handleDeleteModifier(m.id)}>Hapus</button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}

export default ModifierModal;
