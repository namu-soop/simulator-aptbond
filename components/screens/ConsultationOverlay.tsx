'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface ConsultationOverlayProps {
    show: boolean;
    onClose: () => void;
}

export default function ConsultationOverlay({ show, onClose }: ConsultationOverlayProps) {
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        email: '',
        message: '',
        agreement: false
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        if (type === 'checkbox') {
            const checked = (e.target as HTMLInputElement).checked;
            setFormData(prev => ({ ...prev, [name]: checked }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // Here you would typically send the data to an API
        alert('상담 신청이 완료되었습니다. 전문가가 곧 연락드리겠습니다.');
        onClose();
    };

    const isFormValid = formData.name && formData.phone && formData.email && formData.agreement;

    return (
        <AnimatePresence>
            {show && (
                <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-0 sm:p-4 font-sans">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-[#001A1A]/70 backdrop-blur-md"
                        onClick={onClose}
                    />

                    {/* Modal Content */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        transition={{ type: "spring", damping: 25, stiffness: 300 }}
                        className="relative bg-[#F8F9F8] w-full sm:max-w-[520px] rounded-t-[24px] sm:rounded-[32px] shadow-2xl overflow-hidden border border-white/20 max-h-[90vh] sm:max-h-[85vh]"
                    >
                        {/* Header */}
                        <div className="px-5 sm:px-8 pt-5 sm:pt-7 pb-4 sm:pb-5 text-center border-b border-primary/5">
                            <h2 className="text-[18px] sm:text-[20px] font-bold text-primary tracking-tight">상담 신청</h2>
                            <p className="text-[11px] sm:text-[12px] text-primary/40 mt-1 font-medium italic opacity-70">실제 금융 전문가의 맞춤형 상담을 위해 정보를 입력해 주세요</p>
                            <button
                                onClick={onClose}
                                className="absolute right-4 sm:right-6 top-4 sm:top-6 text-primary/20 hover:text-primary/50 transition-colors"
                            >
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="sm:w-6 sm:h-6">
                                    <line x1="18" y1="6" x2="6" y2="18"></line>
                                    <line x1="6" y1="6" x2="18" y2="18"></line>
                                </svg>
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="px-5 sm:px-8 py-4 sm:py-6 space-y-4 sm:space-y-5 max-h-[60vh] sm:max-h-[65vh] overflow-y-auto custom-scrollbar">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                                {/* Name */}
                                <section>
                                    <label className="block text-[10px] sm:text-[11px] font-black text-primary/30 mb-2 ml-1 tracking-normal">성함 <span className="text-primary/60">*</span></label>
                                    <input
                                        required
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        className="w-full bg-white border-2 border-primary/5 rounded-xl sm:rounded-2xl px-4 py-2.5 sm:py-3 text-[14px] sm:text-[15px] font-bold text-primary focus:outline-none focus:border-primary/20 transition-all placeholder:text-primary/10 shadow-sm"
                                        placeholder="홍길동"
                                    />
                                </section>

                                {/* Phone */}
                                <section>
                                    <label className="block text-[10px] sm:text-[11px] font-black text-primary/30 mb-2 ml-1 tracking-normal">연락처 <span className="text-primary/60">*</span></label>
                                    <input
                                        required
                                        type="tel"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        className="w-full bg-white border-2 border-primary/5 rounded-xl sm:rounded-2xl px-4 py-2.5 sm:py-3 text-[14px] sm:text-[15px] font-bold text-primary focus:outline-none focus:border-primary/20 transition-all placeholder:text-primary/10 shadow-sm"
                                        placeholder="010-0000-0000"
                                    />
                                </section>
                            </div>

                            {/* Email */}
                            <section>
                                <label className="block text-[10px] sm:text-[11px] font-black text-primary/30 mb-2 ml-1 tracking-normal">이메일 <span className="text-primary/60">*</span></label>
                                <input
                                    required
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="w-full bg-white border-2 border-primary/5 rounded-xl sm:rounded-2xl px-4 py-2.5 sm:py-3 text-[14px] sm:text-[15px] font-bold text-primary focus:outline-none focus:border-primary/20 transition-all placeholder:text-primary/10 shadow-sm"
                                    placeholder="example@soop.com"
                                />
                            </section>

                            {/* Inquiry */}
                            <section>
                                <label className="block text-[10px] sm:text-[11px] font-black text-primary/30 mb-2 ml-1 tracking-normal">문의사항</label>
                                <textarea
                                    name="message"
                                    value={formData.message}
                                    onChange={handleChange}
                                    rows={3}
                                    className="w-full bg-white border-2 border-primary/5 rounded-xl sm:rounded-2xl px-4 py-2.5 sm:py-3 text-[13px] sm:text-[14px] font-bold text-primary focus:outline-none focus:border-primary/20 transition-all placeholder:text-primary/10 shadow-sm resize-none"
                                    placeholder="상담 시 궁금하신 내용을 자유롭게 적어주세요"
                                />
                            </section>

                            {/* Agreement */}
                            <section className="bg-primary/5 p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-primary/5">
                                <label className="flex items-start gap-2.5 sm:gap-3 cursor-pointer group">
                                    <input
                                        required
                                        type="checkbox"
                                        name="agreement"
                                        checked={formData.agreement}
                                        onChange={handleChange}
                                        className="mt-0.5 sm:mt-1 w-4 h-4 rounded border-primary/20 text-primary/70 focus:ring-primary/40 accent-primary"
                                    />
                                    <div className="flex flex-col">
                                        <span className="text-[12px] sm:text-[13px] font-bold text-primary group-hover:text-primary/80 transition-colors">
                                            개인정보 수집 및 이용에 동의합니다 <span className="text-primary/60">*</span>
                                        </span>
                                        <p className="text-[9px] sm:text-[10px] text-primary/40 mt-1 leading-relaxed">
                                            수집항목: 성함, 연락처, 이메일, 문의사항 | 이용목적: 상담 서비스 제공 및 문의 응대 | 보유기간: 상담 완료 후 1년
                                        </p>
                                    </div>
                                </label>
                            </section>

                            {/* Submit Button */}
                            <div className="pt-2 pb-2">
                                <button
                                    type="submit"
                                    disabled={!isFormValid}
                                    className="w-full bg-primary text-white py-3.5 sm:py-4 rounded-xl sm:rounded-2xl text-[14px] sm:text-[16px] font-black shadow-xl shadow-primary/20 hover:shadow-2xl hover:translate-y-[-2px] active:translate-y-[0px] transition-all disabled:opacity-30 disabled:translate-y-0 disabled:shadow-none disabled:cursor-not-allowed outline-none"
                                >
                                    상담 신청하기
                                </button>
                                <p className="text-center text-[9px] sm:text-[10px] text-primary/30 mt-2.5 sm:mt-3 font-medium">
                                    신청 즉시 담당 전문가가 지정되어 영업일 기준 24시간 이내 연락드립니다.
                                </p>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
