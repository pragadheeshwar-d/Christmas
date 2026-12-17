import { motion } from 'framer-motion';
import { Mail, Phone, Sparkles } from 'lucide-react';
import { useCmsPublic } from '../hooks/useCmsPublic';
import { GoogleColorBar } from '../components/FestiveDecorations';

export function ContactPage() {
  const { data } = useCmsPublic();
  const contact = data?.sections?.contact;

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-12 py-12">
      <motion.div
        initial={{ opacity: 0, x: 48 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ type: 'spring', stiffness: 90, damping: 18 }}
        className="gdg-card w-full rounded-3xl overflow-hidden text-center"
      >
        <GoogleColorBar />
        <div className="p-8 sm:p-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#C3ECF6] border border-[#1E1E1E] text-[#1E1E1E] font-mono-code text-xs font-bold mb-4">
            <Sparkles className="w-3.5 h-3.5 text-[#4285F4]" />
            <span>{contact?.organizerName ?? 'Google Developer Group on Campus · KCE'}</span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1E1E1E] mb-3">
            {contact?.heading ?? "We're Here to Help!"}
          </h1>
          <p className="text-[#434343] text-sm sm:text-base max-w-xl mx-auto mb-8">
            {contact?.description ??
              'Have questions or need assistance regarding TechXmas 2026 registration or the event? Feel free to contact the organizing team.'}
          </p>

          <div className="grid sm:grid-cols-2 gap-4 text-left">
            <motion.a
              whileHover={{ y: -2 }}
              href={`mailto:${contact?.email ?? 'gdgoc@kce.ac.in'}`}
              className="flex items-center gap-4 p-5 rounded-2xl bg-[#F0F0F0]/70 border-[1.5px] border-[#1E1E1E] hover:bg-[#C3ECF6]/40 transition"
            >
              <div className="w-11 h-11 rounded-xl bg-[#C3ECF6] border border-[#1E1E1E] flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5 text-[#1E1E1E]" />
              </div>
              <div>
                <div className="font-mono-code text-xs font-bold text-[#434343] uppercase tracking-wider">Email</div>
                <div className="text-sm sm:text-base font-bold text-[#1E1E1E]">
                  {contact?.email ?? 'gdgoc@kce.ac.in'}
                </div>
              </div>
            </motion.a>

            <motion.div
              whileHover={{ y: -2 }}
              className="flex items-center gap-4 p-5 rounded-2xl bg-[#F0F0F0]/70 border-[1.5px] border-[#1E1E1E]"
            >
              <div className="w-11 h-11 rounded-xl bg-[#CCF6C5] border border-[#1E1E1E] flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5 text-[#1E1E1E]" />
              </div>
              <div>
                <div className="font-mono-code text-xs font-bold text-[#434343] uppercase tracking-wider">Phone</div>
                <div className="text-sm sm:text-base font-bold text-[#1E1E1E]">
                  {contact?.phone ?? '+91 98765 43210'}
                </div>
              </div>
            </motion.div>
          </div>

          <p className="font-script text-2xl text-[#EA4335] mt-8">
            Help Santa and Save Christmas — see you at TechXmas 2026!
          </p>
        </div>
      </motion.div>
    </div>
  );
}
