<script>
import { nextTick } from 'vue'
import BrandButton from '@/components/BrandButton.vue'
import { MAX_PHOTO_BYTES, PHOTO_TYPES } from '@/data/missions'
import { photoDataUrl } from '@/data/photos'

export default {
    name: 'SwapsAddItem',
    components: {
        BrandButton,
    },
    emits: ['close', 'publish'],
    data() {
        return {
            form: {
                title: '',
                category: '',
                condition: '',
                description: '',
                photo: null,
            },
            photoError: '',
            previousFocus: null,
            previousBodyOverflow: '',
            previousDocumentOverflow: '',
            appElement: null,
            previousAppInert: false,
        }
    },
    async mounted() {
        //store the previous focus and overflow styles, then set the overflow to hidden and focus the first button in the dialog
        this.previousFocus = document.activeElement
        this.previousBodyOverflow = document.body.style.overflow
        this.previousDocumentOverflow = document.documentElement.style.overflow
        this.appElement = document.getElementById('app')
        this.previousAppInert = this.appElement?.inert ?? false

        document.body.style.overflow = 'hidden'
        document.documentElement.style.overflow = 'hidden'
        if (this.appElement) this.appElement.inert = true
        //wait for the next tick to ensure the dialog is rendered before focusing the first button
        await nextTick()
        this.$refs.dialog?.querySelector('button')?.focus()
    },
    beforeUnmount() {
        //restore the previous focus and overflow styles
        document.body.style.overflow = this.previousBodyOverflow
        document.documentElement.style.overflow = this.previousDocumentOverflow
        if (this.appElement) this.appElement.inert = this.previousAppInert
        if (this.previousFocus?.isConnected) this.previousFocus.focus()
    },
    methods: {
        //close the modal and emit the close event to the parent component
        closeModal() {
            this.$emit('close')
        },
        //trap focus within the dialog when tabbing, and close the modal when pressing escape
        onDialogKeydown(event) {
            if (event.key === 'Escape') {
                event.preventDefault()
                this.closeModal()
                return
            }

            if (event.key !== 'Tab') return

            const focusableElements = [
                ...(this.$refs.dialog?.querySelectorAll(
                    'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled)'
                ) ?? []),
            ]
            if (!focusableElements.length) return

            const first = focusableElements[0]
            const last = focusableElements[focusableElements.length - 1]

            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault()
                last.focus()
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault()
                first.focus()
            }
        },
        //handle photo upload, validate the file type and size, and convert it to a base64 string
        onPhoto(event) {
            const input = event.currentTarget
            const file = input.files?.[0]
            input.value = ''
            if (!file) return

            if (!PHOTO_TYPES.includes(file.type)) {
                this.photoError = 'Use a JPG or PNG image.'
                return
            }
            if (file.size > MAX_PHOTO_BYTES) {
                this.photoError = 'The photo must be 5 MB or less.'
                return
            }
            //read the file as a data URL and create an image to check its dimensions
            const reader = new FileReader()
            reader.onerror = () => {
                this.photoError = 'The photo could not be read. Please choose another file.'
            }
            reader.onload = () => {
                const image = new Image()
                image.onerror = () => {
                    this.photoError = 'The photo could not be processed. Please choose another file.'
                }
                image.onload = () => {
                    const scale = Math.min(1, 1200 / image.width)
                    const canvas = document.createElement('canvas')
                    canvas.width = Math.round(image.width * scale)
                    canvas.height = Math.round(image.height * scale)
                    const context = canvas.getContext('2d')
                    if (!context) {
                        this.photoError = 'The photo could not be processed. Please choose another file.'
                        return
                    }
                    //convert image to jpeg and compress it to 82% quality, then store it as base64 string without the data url prefix
                    context.drawImage(image, 0, 0, canvas.width, canvas.height)
                    this.form.photo = canvas.toDataURL('image/jpeg', 0.82).split(',')[1]
                    this.photoError = ''
                }
                image.src = String(reader.result)
            }
            reader.readAsDataURL(file)
        },
        //send the form data to the parent component and close the modal
        publish() {
            this.$emit('publish', {
                title: this.form.title.trim(),
                category: this.form.category,
                condition: this.form.condition,
                description: this.form.description.trim(),
                photo: this.form.photo,
            })
            this.closeModal()
        },
        photoDataUrl,
    },
}
</script>

<template>
    <Teleport to="body">
        <Transition name="add-item-modal" appear>
            <div class="modal-backdrop" @click.self="closeModal">
                <section
                    ref="dialog"
                    class="add-item-dialog"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="add-item-title"
                    @keydown="onDialogKeydown"
                >
                    <header class="dialog-header">
                        <div class="heading-copy">
                            <p class="eyebrow">SWAP BANK</p>
                            <h2 id="add-item-title">Add item</h2>
                            <p class="dialog-description">List equipment you’re ready to swap.</p>
                        </div>
                        <button
                            type="button"
                            class="close-button"
                            aria-label="Close add item dialog"
                            @click="closeModal"
                        >
                            ×
                        </button>
                    </header>

                    <form class="item-form" @submit.prevent="publish">
                        <div class="field">
                            <label for="item-title">Item name</label>
                            <input
                                id="item-title"
                                v-model="form.title"
                                type="text"
                                maxlength="80"
                                placeholder="e.g., USB-C docking station"
                                required
                            />
                        </div>

                        <div class="field-row">
                            <div class="field">
                                <label for="item-category">Category</label>
                                <select id="item-category" v-model="form.category" required>
                                    <option value="" disabled>Select a category</option>
                                    <option>Computers</option>
                                    <option>Peripherals</option>
                                    <option>Displays</option>
                                    <option>Cables</option>
                                    <option>Networking</option>
                                </select>
                            </div>

                            <div class="field">
                                <label for="item-condition">Condition</label>
                                <select id="item-condition" v-model="form.condition" required>
                                    <option value="" disabled>Select a condition</option>
                                    <option>Like new</option>
                                    <option>Very good</option>
                                    <option>Good</option>
                                    <option>Fair</option>
                                </select>
                            </div>
                        </div>

                        <div class="field">
                            <label for="item-description">Equipment description</label>
                            <textarea
                                id="item-description"
                                v-model="form.description"
                                maxlength="500"
                                placeholder="Include the model, what’s included, and any wear."
                                required
                            ></textarea>
                        </div>

                        <div class="photo-field">
                            <label class="photo-upload" :class="{ 'photo-upload-filled': form.photo }">
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png"
                                    class="visually-hidden"
                                    aria-label="Add a photo of the item"
                                    @change="onPhoto"
                                />
                                <img
                                    v-if="form.photo"
                                    class="photo-preview"
                                    :src="photoDataUrl(form.photo)"
                                    alt=""
                                />
                                <span class="photo-copy">
                                    <strong>{{ form.photo ? 'Change item photo' : '+ Add a photo of the item' }}</strong>
                                    <small>JPG or PNG, up to 5 MB</small>
                                </span>
                            </label>
                            <p v-if="photoError" class="photo-error" role="alert">{{ photoError }}</p>
                        </div>

                        <footer class="form-actions">
                            <button type="button" class="cancel-button" @click="closeModal">Cancel</button>
                            <BrandButton type="submit" :arrow-circle="true">Publish item</BrandButton>
                        </footer>
                    </form>
                </section>
            </div>
        </Transition>
    </Teleport>
</template>

<style scoped>
.modal-backdrop {
    position: fixed;
    z-index: 110;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow-y: auto;
    padding: var(--spacing-md);
    background: rgb(17 24 39 / 48%);
    overscroll-behavior: contain;
}

.add-item-dialog {
    display: flex;
    width: min(100%, 600px);
    max-height: calc(100vh - 32px);
    flex-direction: column;
    gap: var(--spacing-md);
    overflow-y: auto;
    padding: var(--spacing-lg);
    border-radius: var(--radius-lg);
    background: var(--color-bg-page);
    box-shadow: 0 16px 48px rgb(0 0 0 / 24%);
    color: var(--color-text-primary);
}

.dialog-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: var(--spacing-md);
}

.heading-copy {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-xs);
}

.eyebrow {
    color: var(--color-text-secondary);
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 1.5px;
}

.dialog-header h2 {
    font-family: var(--font-display);
    font-size: 30px;
    font-weight: 800;
}

.dialog-description {
    color: var(--color-text-secondary);
    font-size: 14px;
}

.close-button {
    display: grid;
    width: 36px;
    height: 36px;
    flex: 0 0 36px;
    place-items: center;
    border: 1px solid var(--color-border-default);
    border-radius: 50%;
    background: var(--color-bg-page);
    color: var(--color-text-primary);
    cursor: pointer;
    font-size: 24px;
    line-height: 1;
}

.item-form {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-sm);
}

.field-row {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--spacing-md);
}

.field {
    display: flex;
    min-width: 0;
    flex-direction: column;
    gap: var(--spacing-xs);
}

.field label {
    color: var(--color-text-primary);
    font-size: 13px;
    font-weight: 500;
}

.field input,
.field select,
.field textarea {
    width: 100%;
    min-height: 48px;
    padding: 0 var(--spacing-md);
    border: 1px solid var(--color-border-default);
    border-radius: var(--radius-sm);
    background: var(--color-bg-input);
    color: var(--color-text-primary);
    font: inherit;
    font-size: 14px;
}

.field textarea {
    min-height: 88px;
    padding-top: var(--spacing-sm);
    padding-bottom: var(--spacing-sm);
    resize: vertical;
}

.field input::placeholder,
.field textarea::placeholder {
    color: var(--color-text-placeholder);
}

.field input:focus-visible,
.field select:focus-visible,
.field textarea:focus-visible,
.close-button:focus-visible,
.cancel-button:focus-visible,
.photo-upload:focus-within {
    outline: 2px solid var(--color-bg-inverse);
    outline-offset: 2px;
}

.photo-field {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-xs);
}

.photo-upload {
    display: flex;
    min-height: 64px;
    align-items: center;
    justify-content: center;
    gap: var(--spacing-sm);
    padding: var(--spacing-sm);
    border: 1px solid var(--color-border-default);
    border-radius: var(--radius-md);
    background: var(--color-bg-surface);
    cursor: pointer;
}

.photo-upload-filled {
    justify-content: flex-start;
}

.photo-preview {
    width: 56px;
    height: 56px;
    flex: 0 0 56px;
    border-radius: var(--radius-sm);
    object-fit: cover;
}

.photo-copy {
    display: flex;
    flex-direction: column;
    gap: var(--spacing-2xs);
    text-align: center;
}

.photo-upload-filled .photo-copy {
    text-align: left;
}

.photo-copy strong {
    color: var(--color-text-primary);
    font-size: 13px;
    font-weight: 700;
}

.photo-copy small {
    color: var(--color-text-secondary);
    font-size: 11px;
}

.photo-error {
    color: var(--color-text-error);
    font-size: 12px;
}

.form-actions {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: var(--spacing-sm);
}

.cancel-button {
    min-height: 48px;
    padding: 0 var(--spacing-lg);
    border: 1px solid var(--color-border-default);
    border-radius: var(--radius-full);
    background: var(--color-bg-surface);
    color: var(--color-text-primary);
    cursor: pointer;
    font-size: 14px;
    font-weight: 700;
}

.form-actions :deep(.brand-button) {
    width: auto;
    min-width: 190px;
}

.add-item-modal-enter-active,
.add-item-modal-leave-active {
    transition: opacity 0.18s ease;
}

.add-item-modal-enter-active .add-item-dialog,
.add-item-modal-leave-active .add-item-dialog {
    transition: transform 0.18s ease;
}

.add-item-modal-enter-from,
.add-item-modal-leave-to {
    opacity: 0;
}

.add-item-modal-enter-from .add-item-dialog,
.add-item-modal-leave-to .add-item-dialog {
    transform: translateY(10px);
}

@media (max-width: 560px) {
    .add-item-dialog {
        padding: var(--spacing-md);
    }

    .field-row {
        grid-template-columns: minmax(0, 1fr);
    }

    .form-actions {
        align-items: stretch;
        flex-direction: column-reverse;
    }

    .form-actions :deep(.brand-button) {
        width: 100%;
    }

    .cancel-button {
        width: 100%;
    }
}
</style>
