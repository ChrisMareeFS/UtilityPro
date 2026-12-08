import mongoose from 'mongoose';

const { Schema } = mongoose;

const userSchema = new Schema({
  firebaseUid: { type: String, required: true, unique: true },
  email: { type: String, index: true },
  name: String,
  role: { type: String, default: 'user' },
  popiaConsent: { version: String, acceptedAt: Date },
  notificationPrefs: { uploadReminderDay: Number, pushTokens: [String] },
  deletedAt: Date,
}, { timestamps: { createdAt: true, updatedAt: false } });

const entitlementSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  plan: String,
  status: { type: String, enum: ['trial', 'active', 'past_due', 'cancelled', 'expired'], index: true },
  source: { type: String, enum: ['payfast', 'apple', 'google', 'manual'] },
  currentPeriodEnd: Date,
  providerRefs: Schema.Types.Mixed,
});

const paymentSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
  provider: String,
  amount: Number,
  fee: Number,
  status: String,
  providerPaymentId: { type: String, index: true },
  rawNotification: Schema.Types.Mixed,
  receivedAt: { type: Date, default: Date.now },
});

const propertySchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  metro: { type: String, required: true },
  accountNumber: String,
  label: String,
  address: String,
  erfNumber: String,
  valuation: Number,
  ratingCategory: String,
  meters: [{ number: String, service: String }],
});
propertySchema.index({ userId: 1, metro: 1, accountNumber: 1 });

const statementSchema = new Schema({
  propertyId: { type: Schema.Types.ObjectId, ref: 'Property', index: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  fileKey: String,
  mimeType: String,
  rawText: String,
  extraction: Schema.Types.Mixed,
  extractionModel: String,
  extractionVersion: String,
  validation: { reconciles: Boolean, issues: [String] },
  status: { type: String, enum: ['uploaded', 'extracting', 'extracted', 'needs_review', 'failed'], index: true },
  statementDate: Date,
  periodStart: Date,
  periodEnd: Date,
}, { timestamps: true });

const auditSchema = new Schema({
  statementId: { type: Schema.Types.ObjectId, ref: 'Statement', index: true },
  manualInput: Schema.Types.Mixed,
  tariffVersionId: { type: Schema.Types.ObjectId, ref: 'Tariff' },
  computedLines: Schema.Types.Mixed,
  differences: Schema.Types.Mixed,
  findings: Schema.Types.Mixed,
}, { timestamps: { createdAt: true, updatedAt: false } });

const conversationSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  propertyId: { type: Schema.Types.ObjectId, ref: 'Property' },
  statementIds: [{ type: Schema.Types.ObjectId, ref: 'Statement' }],
  title: String,
  status: { type: String, enum: ['open', 'finalised'], default: 'open' },
  finalisedAt: Date,
}, { timestamps: true });

const messageSchema = new Schema({
  conversationId: { type: Schema.Types.ObjectId, ref: 'Conversation', required: true, index: true },
  role: { type: String, required: true },
  content: { type: String, required: true },
  model: String,
  tokens: Schema.Types.Mixed,
}, { timestamps: { createdAt: true, updatedAt: false } });

const reportSchema = new Schema({
  conversationId: { type: Schema.Types.ObjectId, ref: 'Conversation' },
  auditId: { type: Schema.Types.ObjectId, ref: 'Audit' },
  title: String,
  body: String,
  pdfKey: String,
}, { timestamps: { createdAt: true, updatedAt: false } });

const disputeSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  propertyId: { type: Schema.Types.ObjectId, ref: 'Property' },
  statementId: { type: Schema.Types.ObjectId, ref: 'Statement' },
  amount: Number,
  description: String,
  sentAt: Date,
  sentTo: String,
  reference: String,
  status: { type: String, enum: ['draft', 'sent', 'no_response', 'escalated', 'resolved', 'rejected'], index: true },
  history: [Schema.Types.Mixed],
});

const letterSchema = new Schema({
  type: { type: String, enum: ['dispute', 'escalation_ombud', 'escalation_councillor', 'escalation_public_protector', 'valuation_objection'] },
  userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
  relatedIds: Schema.Types.Mixed,
  body: String,
  pdfKey: String,
}, { timestamps: true });

const meterReadingSchema = new Schema({
  propertyId: { type: Schema.Types.ObjectId, ref: 'Property', required: true, index: true },
  meterNumber: String,
  service: String,
  value: Number,
  readAt: Date,
  photoKey: String,
  source: { type: String, enum: ['user_photo', 'user_typed'] },
  aiConfidence: Number,
});

const valuationRequestSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User' },
  guestContact: Schema.Types.Mixed,
  metro: { type: String, index: true },
  propertyDetails: Schema.Types.Mixed,
  reason: String,
  status: { type: String, index: true },
}, { timestamps: true });

const tariffSchema = new Schema({
  metro: { type: String, required: true },
  name: String,
  province: String,
  financialYear: { type: String, required: true },
  version: { type: Number, required: true },
  effectiveFrom: Date,
  lastCheckedAt: Date,
  checkedBy: String,
  legacyUpdatedAt: String,
  source: { document: String, url: String },
  reviewFlags: [{ field: String, message: String }],
  services: Schema.Types.Mixed,
});
tariffSchema.index({ metro: 1, financialYear: 1, version: 1 }, { unique: true });

const bylawSchema = new Schema({
  metro: { type: String, required: true, index: true },
  title: String,
  section: String,
  text: String,
  sourceUrl: String,
  lastCheckedAt: Date,
});
bylawSchema.index({ metro: 1, section: 1 });

const contactSchema = new Schema({
  metro: { type: String, required: true, index: true },
  type: { type: String, enum: ['billing', 'disputes', 'ombud', 'valuations', 'other'] },
  name: String,
  email: String,
  phone: String,
  postal: String,
  physical: String,
  sourceUrl: String,
  lastCheckedAt: Date,
});

const metroSettingsSchema = new Schema({
  metro: { type: String, required: true, unique: true },
  name: String,
  province: String,
  valuationObjectionWindow: Schema.Types.Mixed,
  notes: String,
});

const aiUsageSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
  trialId: { type: Schema.Types.ObjectId, ref: 'Trial' },
  feature: String,
  model: String,
  inputTokens: Number,
  cachedTokens: Number,
  outputTokens: Number,
  costUsd: Number,
}, { timestamps: { createdAt: true, updatedAt: false } });

const trialSchema = new Schema({
  anonymousUid: { type: String, unique: true },
  deviceId: { type: String, index: true },
  ip: { type: String, index: true },
  billChecksUsed: { type: Number, default: 0 },
  questionsUsed: { type: Number, default: 0 },
});

const adminAuditSchema = new Schema({
  adminId: { type: String, required: true, index: true },
  action: String,
  target: String,
  before: Schema.Types.Mixed,
  after: Schema.Types.Mixed,
}, { timestamps: { createdAt: true, updatedAt: false } });

export const User = mongoose.model('User', userSchema);
export const Entitlement = mongoose.model('Entitlement', entitlementSchema);
export const Payment = mongoose.model('Payment', paymentSchema);
export const Property = mongoose.model('Property', propertySchema);
export const Statement = mongoose.model('Statement', statementSchema);
export const Audit = mongoose.model('Audit', auditSchema);
export const Conversation = mongoose.model('Conversation', conversationSchema);
export const Message = mongoose.model('Message', messageSchema);
export const Report = mongoose.model('Report', reportSchema);
export const Dispute = mongoose.model('Dispute', disputeSchema);
export const Letter = mongoose.model('Letter', letterSchema);
export const MeterReading = mongoose.model('MeterReading', meterReadingSchema);
export const ValuationRequest = mongoose.model('ValuationRequest', valuationRequestSchema);
export const Tariff = mongoose.model('Tariff', tariffSchema);
export const Bylaw = mongoose.model('Bylaw', bylawSchema);
export const Contact = mongoose.model('Contact', contactSchema);
export const MetroSettings = mongoose.model('MetroSettings', metroSettingsSchema);
export const AiUsage = mongoose.model('AiUsage', aiUsageSchema);
export const Trial = mongoose.model('Trial', trialSchema);
export const AdminAudit = mongoose.model('AdminAudit', adminAuditSchema);
