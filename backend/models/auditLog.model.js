import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema(
  {
    action: { 
      type: String, 
      required: true 
    },
    userId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'User' 
    },
    entityType: { 
      type: String, 
      required: true 
    },
    entityId: { 
      type: mongoose.Schema.Types.ObjectId 
    },
    details: { 
      type: Object 
    }
  },
  { 
    // On utilise timestamps: true pour générer automatiquement createdAt (qui remplace ton champ timestamp)
    timestamps: { createdAt: true, updatedAt: false } 
  }
);

const AuditLog = mongoose.model('AuditLog', auditLogSchema);
export default AuditLog;