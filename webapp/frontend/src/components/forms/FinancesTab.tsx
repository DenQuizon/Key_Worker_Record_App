'use client';

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FormData } from '@/app/forms/[userId]/[month]/[year]/page';

interface Props {
    data: FormData;
    updateField: (field: keyof FormData, value: any) => void;
}

export default function FinancesTab({ data, updateField }: Props) {
    return (
        <Card>
            <CardHeader><CardTitle>My Finances</CardTitle></CardHeader>
            <CardContent className="space-y-6">
                <div className="space-y-2">
                    <Label>How much money do I have in my cash box?</Label>
                    <div className="flex items-center gap-2">
                        <span className="font-bold">£</span>
                        <Input value={data.finance_cash_box || ''} onChange={e => updateField('finance_cash_box', e.target.value)} />
                    </div>
                </div>

                <div className="space-y-2">
                    <Label>Does it need topping up (above £30.00)?</Label>
                    <div className="flex items-center gap-4">
                        <label className="flex items-center gap-2">
                            <input type="radio" checked={data.finance_top_up === 'Yes'} onChange={() => updateField('finance_top_up', 'Yes')} /> Yes
                        </label>
                        <label className="flex items-center gap-2">
                            <input type="radio" checked={data.finance_top_up === 'No'} onChange={() => updateField('finance_top_up', 'No')} /> No
                        </label>
                    </div>
                </div>

                <div className="space-y-2">
                    <Label>If YES, how much to take out?</Label>
                    <div className="flex items-center gap-2">
                        <span className="font-bold">£</span>
                        <Input value={data.finance_take_out || ''} onChange={e => updateField('finance_take_out', e.target.value)} />
                    </div>
                </div>

                <div className="pt-4 border-t space-y-4">
                    <Label className="font-bold text-base">If YES, plan this and enter it into the diary:</Label>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Date and Time</Label>
                            <Input value={data.finance_diary_datetime || ''} onChange={e => updateField('finance_diary_datetime', e.target.value)} />
                        </div>
                        <div className="space-y-2">
                            <Label>Supporting Staff</Label>
                            <Input value={data.finance_diary_staff || ''} onChange={e => updateField('finance_diary_staff', e.target.value)} />
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
