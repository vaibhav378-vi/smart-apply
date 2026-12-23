// MongoDB when MONGODB_URI is set, otherwise memory (for local demo).
// Demo data is deleted automatically after 24 hours.
export async function createStore(uri) {
  if (!uri) {
    const rows = [];
    return {
      type: 'memory',
      async save(data) {
        rows.push(data);
        if (rows.length > 50) rows.shift();
        return `demo-${Date.now()}`;
      },
    };
  }
  const { default: mongoose } = await import('mongoose');
  await mongoose.connect(uri);
  const schema = new mongoose.Schema(
    {
      fullName: String, email: String, phone: String, whatsapp: String, dob: String, gender: String,
      qualifications: [{ _id: false, level: String, degree: String, specialization: String, college: String, year: String, status: String, scoreSystem: String, score: String }],
      noticePeriod: String, skills: String, city: String, address: String,
      portfolio: String, linkedin: String, github: String, statement: String, agreed: Boolean,
      createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 },
    },
    { versionKey: false },
  );
  const Application = mongoose.model('Application', schema);
  return {
    type: 'mongodb',
    async save(data) {
      return (await Application.create(data)).id;
    },
  };
}
