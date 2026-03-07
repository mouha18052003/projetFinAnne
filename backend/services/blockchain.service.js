import { ethers } from 'ethers';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import ABI from './contractABI.json' with { type: 'json' };
import Transaction from '../models/transaction.model.js'; 

// Configuration du chemin .env
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

// Initialisation Blockchain
const provider = new ethers.JsonRpcProvider(process.env.BLOCKCHAIN_RPC_URL);
const wallet = new ethers.Wallet(process.env.BLOCKCHAIN_PRIVATE_KEY, provider);
const contract = new ethers.Contract(process.env.BLOCKCHAIN_CONTRACT_ADDRESS, ABI, wallet);

export const notarizeTransaction = async (mongoId, amount, type) => {
    try {
        const dataHash = ethers.id(`${mongoId}-${amount}-${type}-${Date.now()}`);
        console.log(`🚀 Envoi vers Polygon pour : ${mongoId}...`);
        
        // Utilisation de tes fonds POL
        const tx = await contract.notarize(mongoId, dataHash);
        const receipt = await tx.wait();
        
        console.log("✅ Succès ! Hash blockchain :", receipt.hash);

        // Mise à jour de MongoDB
        await Transaction.findByIdAndUpdate(mongoId, { 
            blockchainHash: receipt.hash,
            status: 'Certifiée'
        });

        return receipt.hash;
    } catch (error) {
        console.error("❌ Erreur notarisation :", error.message);
        return null;
    }
};

export const processPendingCertifications = async () => {
    try {
        const uri = process.env.MONGO_URI;
        
        if (!uri) {
            throw new Error("MONGO_URI n'est pas définie dans le fichier .env");
        }

        if (mongoose.connection.readyState === 0) {
            await mongoose.connect(uri);
            console.log("🔌 Connecté à MongoDB : bank_simulator");
        }

        // On cherche les transactions "Non notarisées"
        const pending = await Transaction.find({ 
            $or: [
                { blockchainHash: null }, 
                { blockchainHash: "" }, 
                { blockchainHash: { $exists: false } }
            ] 
        });

        if (pending.length === 0) {
            console.log("✅ Aucune transaction en attente de certification.");
            return;
        }

        console.log(`🔍 ${pending.length} transactions à certifier.`);

        for (const trans of pending) {
            await notarizeTransaction(trans._id.toString(), trans.amount, trans.type);
            // Petite pause pour laisser le temps au réseau de traiter le nonce
            await new Promise(r => setTimeout(r, 2000)); 
        }

        console.log("🎯 Fin de la session de rattrapage. Le serveur reste en écoute...");
        
    } catch (err) {
        console.error("🔥 Erreur lors du traitement :", err.message);
        // On ne coupe plus le processus avec exit()
    }
};

// Lancement initial au démarrage du serveur
processPendingCertifications();

// Relancer automatiquement toutes les 5 minutes pour certifier les nouveaux virements
setInterval(processPendingCertifications, 300000);