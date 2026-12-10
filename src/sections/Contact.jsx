import { useRef, useState } from 'react'
import { gsap, useGSAP } from '../hooks/gsap.js'
import { icons } from '../data/icons.js'
import './scss/Contact.scss'

const email = 'rkdus9380@naver.com'
const github = 'https://github.com/madebyjisu'

// 공통 입력 필드
function ContactField({
    label,
    name,
    type = 'text',
    placeholder,
}) {
    return (
        <label className="contact-field">
            <span>{label}</span>

            {type === 'textarea' ? (
                <textarea
                    name={name}
                    placeholder={placeholder}
                    maxLength={1000}
                    required
                />
            ) : (
                <input
                    type={type}
                    name={name}
                    placeholder={placeholder}
                    autoComplete={name}
                    maxLength={100}
                    required
                />
            )}
        </label>
    )
}

export default function Contact() {
    const sectionRef = useRef(null)
    // CONTACT_COPY_EMAIL_V1: clipboard is a convenience; the mailto link remains available.
    const [copyStatus, setCopyStatus] = useState('idle')
    const copyEmail = async () => {
        try {
            await navigator.clipboard.writeText(email)
            setCopyStatus('copied')
        } catch {
            setCopyStatus('error')
        }
    }

    // ========================================
    // 등장 애니메이션
    // ========================================

    useGSAP(() => {
        const section = sectionRef.current

        if (!section) return

        const mm = gsap.matchMedia(section)

        mm.add(
            '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
            () => {
                const tl = gsap.timeline({
                    paused: true,
                    defaults: {
                        ease: 'power3.out',
                    },
                })

                // 왼쪽 엽서 등장
                tl.from('.contact-postcard', {
                    x: -35,
                    autoAlpha: 0,
                    duration: 0.8,
                }, 0)

                // 오른쪽 봉투 등장
                tl.from('.contact-envelope', {
                    y: 50,
                    autoAlpha: 0,
                    duration: 0.9,
                }, 0.15)

                // 마지막 편지 문구 등장
                tl.from('.envelope-letter', {
                    autoAlpha: 0,
                    duration: 0.6,
                }, 0.65)

                const observer = new IntersectionObserver(
                    ([entry]) => {
                        if (entry.isIntersecting) {
                            tl.play()
                            observer.disconnect()
                        }
                    },
                    { threshold: 0.3 }
                )

                observer.observe(section)

                return () => observer.disconnect()
            }
        )

        return () => mm.revert()

    }, { scope: sectionRef })

    // ========================================
    // 이메일 작성
    // ========================================

    const handleSubmit = (e) => {
        e.preventDefault()

        const formData = new FormData(e.currentTarget)

        const name = formData.get('name')
        const replyEmail = formData.get('email')
        const message = formData.get('message')

        const subject = `[Portfolio Contact] ${name}님의 편지`

        const body = [
            '안녕하세요, 강지수님.',
            '',
            message,
            '',
            `FROM. ${name}`,
            `REPLY TO. ${replyEmail}`,
        ].join('\n')

        window.location.href =
            `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    }

    return (
        <section
            ref={sectionRef}
            className="contact"
            id="contact"
            aria-label="Contact"
        >
            <div className="contact-stage">

                {/* 왼쪽 엽서 */}
                <form
                    className="contact-postcard"
                    onSubmit={handleSubmit}
                >

                    {/* 우표 */}
                    <img
                        className="contact-stamp"
                        src="/images/contact/contact-stamp.png"
                        alt=""
                    />

                    {/* 왼쪽 입력 영역 */}
                    <div className="postcard-form">

                        <div className="postcard-heading">
                            <h2>mail</h2>
                            <p>To. JISU DESIGN LAB.</p>
                        </div>

                        <div className="contact-fields">

                            <ContactField
                                label="FROM. YOUR NAME"
                                name="name"
                                placeholder="이름을 입력해 주세요"
                            />

                            <ContactField
                                label="REPLY TO. YOUR EMAIL"
                                name="email"
                                type="email"
                                placeholder="이메일을 입력해 주세요"
                            />

                            <ContactField
                                label="YOUR MESSAGE"
                                name="message"
                                type="textarea"
                                placeholder="전하고 싶은 이야기를 남겨 주세요."
                            />

                        </div>
                    </div>

                    {/* 오른쪽 연락처 영역 */}
                    <div className="postcard-info">

                        <div className="contact-invitation">
                            <p className="contact-greeting">
                                DEAR LISTENER,
                            </p>

                            <h3>LET'S CONNECT.</h3>

                            <p className="contact-description">
                                새로운 기회와 다양한 협업을 기다리고 있습니다.
                            </p>
                        </div>

                        <dl className="contact-links">

                            <div>
                                <dt className="contact-email-label">
                                    EMAIL
                                    <button
                                        type="button"
                                        className="contact-copy"
                                        onClick={copyEmail}
                                        aria-label="이메일 주소 복사"
                                    >
                                        {copyStatus === 'copied' ? 'COPIED' : 'COPY'}
                                    </button>
                                    <span className="contact-copy-status" role="status">
                                        {copyStatus === 'copied' ? '이메일 주소를 복사했습니다.' : copyStatus === 'error' ? '복사할 수 없습니다. 이메일 주소를 직접 선택해 복사해 주세요.' : ''}
                                    </span>
                                </dt>
                                <dd>
                                    <a href={`mailto:${email}`}>
                                        {email}
                                        <img
                                            src={icons.arrowUpRight}
                                            alt=""
                                        />
                                    </a>
                                </dd>
                            </div>

                            <div>
                                <dt>GITHUB</dt>
                                <dd>
                                    <a
                                        href={github}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        {github}
                                        <img
                                            src={icons.arrowUpRight}
                                            alt=""
                                        />
                                    </a>
                                </dd>
                            </div>

                        </dl>

                        <button
                            type="submit"
                            className="contact-send"
                        >
                            SEND LETTER
                        </button>

                        <p className="contact-send-note">
                            이메일 작성 프로그램이 열립니다.
                        </p>

                    </div>
                </form>

                {/* 오른쪽 봉투 */}
                <div className="contact-envelope">

                    <img
                        className="envelope-image"
                        src="/images/contact/contact-envelope.png"
                        alt=""
                    />

                    {/* 편지 위의 문구 */}
                    <div className="envelope-letter">

                        <p className="letter-label">
                            A NOTE FROM THE ARTIST
                        </p>

                        <h3 className="letter-title">
                            THANK YOU FOR LISTENING.
                        </h3>

                        <div className="letter-description">
                            <p>
                                이 레코드의 마지막 곡은 끝났지만,<br />
                                디자인을 향한 저의 이야기는 계속 이어집니다.
                            </p>

                            <p>
                                저의 트랙리스트를 끝까지 들어주셔서 감사합니다.
                            </p>
                        </div>

                        <p className="letter-signature">
                            FROM. <span>JISU</span>
                        </p>

                    </div>
                </div>

            </div>
        </section>
    )
}