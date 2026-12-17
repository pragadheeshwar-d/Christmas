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
        className="frost-card w-full rounded-3xl overflow-hidden text-center"
      >
        <GoogleColorBar />
        <div className="p-8 sm:p-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-sky-50 border border-sky-200 text-sky-800 text-xs font-bold mb-4">
            <Sparkles className="w-3.5 h-3.5 text-[#4285F4]" />
            <span>{contact?.organizerName ?? 'GDGoC KCE Organizing Team'}</span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 mb-3">
            {contact?.heading ?? "We're Here to Help!"}
          </h1>
          <p className="text-slate-600 text-sm sm:text-base max-w-xl mx-auto mb-8">
            {contact?.description ??
              'Have questions or need assistance regarding registration or the event? Feel free to contact the organizing team.'}
          </p>

          <div className="grid sm:grid-cols-2 gap-4 text-left">
            <motion.a
              whileHover={{ y: -3 }}
              href={`mailto:${contact?.email ?? 'christmasquiz@event.com'}`}
              className="flex items-center gap-4 p-5 rounded-2xl bg-white border border-sky-200 hover:border-[#4285F4] shadow-xs transition"
            >
              <div className="w-11 h-11 rounded-xl bg-[#4285F4]/12 border border-[#4285F4]/30 flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5 text-[#4285F4]" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Email</div>
                <div className="text-sm sm:text-base font-bold text-slate-900">
                  {contact?.email ?? 'christmasquiz@event.com'}
                </div>
              </div>
            </motion.a>

            <motion.div
              whileHover={{ y: -3 }}
              className="flex items-center gap-4 p-5 rounded-2xl bg-white border border-sky-200 shadow-xs"
            >
              <div className="w-11 h-11 rounded-xl bg-[#34A853]/12 border border-[#34A853]/30 flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5 text-[#34A853]" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Phone</div>
                <div className="text-sm sm:text-base font-bold text-slate-900">
                  {contact?.phone ?? '+91 98765 43210'}
                </div>
              </div>
            </motion.div>
          </div>

          <p className="font-script text-2xl text-[#D92626] mt-8">
            Let the Christmas spirit bring out the quiz champion in you!
          </p>
        </div>
      </motion.div>
    </div>
  );
}
