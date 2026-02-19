'use client';

import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FormData } from '@/app/forms/[userId]/[month]/[year]/page';

interface Props {
    data: FormData;
    updateField: (field: keyof FormData, value: any) => void;
}

export default function HealthTab({ data, updateField }: Props) {
    const addAppointment = () => {
        const newAppt = { name: '', last_seen: '', next_due: '', booked: 'No' };
        updateField('appointments', [...data.appointments, newAppt]);
    };

    const removeAppointment = (index: number) => {
        const newAppts = [...data.appointments];
        newAppts.splice(index, 1);
        updateField('appointments', newAppts);
    };

    const updateAppointment = (index: number, field: string, value: string) => {
        const newAppts = [...data.appointments];
        newAppts[index] = { ...newAppts[index], [field]: value };
        updateField('appointments', newAppts);
    };

    return (
        <div className="space-y-6">
            {/* Appointments */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Appointments</CardTitle>
                    <Button onClick={addAppointment} size="sm">Add Appointment</Button>
                </CardHeader>
                <CardContent>
                    {data.appointments.length === 0 && <p className="text-slate-500 text-sm">No appointments added.</p>}
                    <div className="space-y-4">
                        {data.appointments.map((appt, i) => (
                            <div key={i} className="flex gap-2 items-end border p-4 rounded-md bg-slate-50">
                                <div className="flex-1 space-y-1">
                                    <Label>Name</Label>
                                    <Input value={appt.name} onChange={e => updateAppointment(i, 'name', e.target.value)} placeholder="Appointment Name" />
                                </div>
                                <div className="w-32 space-y-1">
                                    <Label>Last Seen</Label>
                                    <Input value={appt.last_seen} onChange={e => updateAppointment(i, 'last_seen', e.target.value)} placeholder="DD/MM/YYYY" />
                                </div>
                                <div className="w-32 space-y-1">
                                    <Label>Next Due</Label>
                                    <Input value={appt.next_due} onChange={e => updateAppointment(i, 'next_due', e.target.value)} placeholder="DD/MM/YYYY" />
                                </div>
                                <div className="w-24 space-y-1">
                                    <Label>Booked?</Label>
                                    <select
                                        className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
                                        value={appt.booked}
                                        onChange={e => updateAppointment(i, 'booked', e.target.value)}
                                    >
                                        <option value="Yes">Yes</option>
                                        <option value="No">No</option>
                                        <option value="N/A">N/A</option>
                                    </select>
                                </div>
                                <Button variant="destructive" size="icon" onClick={() => removeAppointment(i)}>X</Button>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Health Checks */}
            <Card>
                <CardHeader><CardTitle>Health Checks</CardTitle></CardHeader>
                <CardContent className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Last Weight</Label>
                            <Input value={data.weight || ''} onChange={e => updateField('weight', e.target.value)} />
                        </div>
                        <div className="space-y-2">
                            <Label>Last BP</Label>
                            <Input value={data.bp || ''} onChange={e => updateField('bp', e.target.value)} />
                        </div>
                        <div className="col-span-2 space-y-2">
                            <Label>Weight/BP Comments</Label>
                            <Input value={data.weight_bp_comments || ''} onChange={e => updateField('weight_bp_comments', e.target.value)} />
                        </div>
                    </div>

                    <div className="space-y-4 pt-4 border-t">
                        <div className="flex items-center justify-between">
                            <Label>Health/Fitness/Diet Concerns?</Label>
                            <div className="flex items-center gap-2">
                                <label><input type="radio" checked={data.health_concerns === 'Yes'} onChange={() => updateField('health_concerns', 'Yes')} /> Yes</label>
                                <label><input type="radio" checked={data.health_concerns === 'No'} onChange={() => updateField('health_concerns', 'No')} /> No</label>
                            </div>
                        </div>
                        <Input placeholder="Comments" value={data.health_concerns_comments || ''} onChange={e => updateField('health_concerns_comments', e.target.value)} />
                    </div>

                    <div className="space-y-4 pt-4 border-t">
                        <div className="flex items-center justify-between">
                            <Label>Needs finger/toe nails cut?</Label>
                            <div className="flex items-center gap-2">
                                <label><input type="radio" checked={data.nails_check === 'Yes'} onChange={() => updateField('nails_check', 'Yes')} /> Yes</label>
                                <label><input type="radio" checked={data.nails_check === 'No'} onChange={() => updateField('nails_check', 'No')} /> No</label>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <Input placeholder="Date Checked" value={data.nails_date || ''} onChange={e => updateField('nails_date', e.target.value)} />
                            <Input placeholder="Comments" value={data.nails_comments || ''} onChange={e => updateField('nails_comments', e.target.value)} />
                        </div>
                    </div>

                    <div className="space-y-4 pt-4 border-t">
                        <div className="flex items-center justify-between">
                            <Label>Needs hair cut?</Label>
                            <div className="flex items-center gap-2">
                                <label><input type="radio" checked={data.hair_check === 'Yes'} onChange={() => updateField('hair_check', 'Yes')} /> Yes</label>
                                <label><input type="radio" checked={data.hair_check === 'No'} onChange={() => updateField('hair_check', 'No')} /> No</label>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <Input placeholder="Date Checked" value={data.hair_date || ''} onChange={e => updateField('hair_date', e.target.value)} />
                            <Input placeholder="Comments" value={data.hair_comments || ''} onChange={e => updateField('hair_comments', e.target.value)} />
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
