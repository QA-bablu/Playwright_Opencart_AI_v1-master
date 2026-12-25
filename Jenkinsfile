
pipeline {
    agent any

    environment {
        WEB_APP_URL = 'https://awesomeqa.com/ui/'
    }

    stages {
        stage('Checkout') {
            steps {
                echo 'Source code checked out from GitHub'
                sh 'git --version'
            }
        }

        stage('Build Docker Image') {
            steps {
                echo 'Building Playwright Docker image...'
                sh 'docker build -t playwright-opencart .'
            }
        }

        stage('Run E2E Tests') {
            steps {
                withCredentials([
                    string(credentialsId: 'fakestore-username', variable: 'USERNAME'),
                    string(credentialsId: 'fakestore-password', variable: 'PASSWORD')
                ]) {
                    sh '''
                        set +x

                        if [ -z "$USERNAME" ]; then
                            echo "ERROR: Jenkins USERNAME is empty"
                            exit 1
                        fi

                        if [ -z "$PASSWORD" ]; then
                            echo "ERROR: Jenkins PASSWORD is empty"
                            exit 1
                        fi

                        echo "Jenkins credentials are available"

                        docker run --rm \
                            -e "USERNAME=$USERNAME" \
                            -e "PASSWORD=$PASSWORD" \
                            -e "WEB_APP_URL=$WEB_APP_URL" \
                            --entrypoint /bin/bash \
                            playwright-opencart \
                            -c 'if [ -n "$USERNAME" ] && [ -n "$PASSWORD" ] && [ -n "$WEB_APP_URL" ]; then echo "Docker received all required environment variables"; else echo "Docker environment variables are missing"; exit 1; fi'
                    '''
                }
            }
        }
    }

    post {
        success {
            echo 'Docker environment verification completed successfully!'
        }
        failure {
            echo 'Pipeline failed. Check the console output.'
        }
    }
}
