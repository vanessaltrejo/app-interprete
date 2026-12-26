import { Chat } from './components/Chat';
import { InterpreterCard } from './components/InterpreterCard';
import { ProfilePanel } from './components/ProfilePanel';
import { StartPanel } from './components/StartPanel';
import { TopBar } from './components/TopBar';
import { useSession } from './useSession';

export function App() {
  const session = useSession();

  return (
    <>
      <TopBar
        listening={session.listening}
        muted={session.muted}
        canEnd={session.listening || session.hasData}
        onToggleMute={session.toggleMute}
        onEnd={session.endSession}
      />
      <div className="workspace">
        <ProfilePanel
          profiles={session.profiles}
          patientLanguage={session.patientLanguage}
          onPatientLanguageChange={session.changePatientLanguage}
          languageConfirmed={session.languageConfirmed}
          onConfirmLanguage={session.confirmLanguage}
          onChange={session.updateProfile}
        >
          <InterpreterCard texts={session.texts} onChange={session.updateText} />
        </ProfilePanel>
        <div className="conversation">
          {session.error && <p className="error">{session.error}</p>}
          <Chat messages={session.messages} partials={session.partials}
            patientLanguage={session.patientLanguage} onToggleSpeaker={session.toggleSpeaker}>
            {!session.listening && <StartPanel onStart={session.start} />}
          </Chat>
        </div>
      </div>
    </>
  );
}
